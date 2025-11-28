import tornado.web
import tornado.ioloop
import tornado.escape
import pymysql
import json
import hashlib
import os

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

class CORSMixin:
    def set_default_headers(self):
        self.set_header("Access-Control-Allow-Origin", "http://localhost:3000")
        self.set_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.set_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.set_header("Access-Control-Allow-Credentials", "true")

    def options(self, *args, **kwargs):
        self.set_status(204)
        self.finish()

class BaseHandler(CORSMixin, tornado.web.RequestHandler):
    def get_db(self):
        return pymysql.connect(
    host='127.0.0.1',
    user='root',
    password='',  # keep empty for XAMPP
    db='ecommerce',
    port=3306
)

    def is_admin(self):
        role = self.get_cookie("role")
        return role == "admin"

    def save_uploaded_file(self, file_info):
        if not file_info or not file_info.filename:
            return None
        # Basic sanitization (prod: add type/size checks)
        filename = file_info.filename
        safe_filename = "".join(c for c in filename if c.isalnum() or c in '.-_ ').rstrip()
        if '.' in safe_filename:
            name, ext = safe_filename.rsplit('.', 1)
            safe_filename = f"{name}.{ext.lower()}"
        else:
            safe_filename += '.jpg'
        path = os.path.join(UPLOAD_DIR, safe_filename)
        with open(path, 'wb') as f:
            f.write(file_info.body)
        return f"uploads/{safe_filename}"

class RegisterHandler(BaseHandler):
    def post(self):
        try:
            data = tornado.escape.json_decode(self.request.body)
            username = data["username"]
            email = data["email"]
            password = hashlib.sha256(data["password"].encode()).hexdigest()

            role = data.get("role", "user")
            if role not in ["user", "admin"]:
                self.write({"status": "error", "message": "Invalid role"})
                return

            conn = self.get_db()
            cur = conn.cursor()
            cur.execute(
                "INSERT INTO users (username, email, password, role) VALUES (%s,%s,%s,%s)",
                (username, email, password, role)
            )
            conn.commit()

            self.write({"status": "success", "role": role})

        except pymysql.err.IntegrityError:
            self.write({"status": "error", "message": "Username or email already exists"})
        except Exception as e:
            self.write({"status": "error", "message": str(e)})

class LoginHandler(BaseHandler):
    def post(self):
        try:
            data = tornado.escape.json_decode(self.request.body)
            username = data['username']
            password = hashlib.sha256(data['password'].encode()).hexdigest()

            conn = self.get_db()
            cur = conn.cursor(pymysql.cursors.DictCursor)   # IMPORTANT FIX

            cur.execute(
                "SELECT id, role FROM users WHERE username = %s AND password = %s",
                (username, password)
            )
            result = cur.fetchone()

            if result:
                self.set_cookie("user_id", str(result['id']))
                self.set_cookie("role", result['role'])
                self.write({'status': 'success', 'role': result['role']})
            else:
                self.write({'status': 'error', 'message': 'Invalid credentials'})

        except Exception as e:
            self.write({'status': 'error', 'message': str(e)})
        finally:
            try:
                cur.close()
                conn.close()
            except:
                pass

class LogoutHandler(BaseHandler):
    def post(self):
        self.clear_cookie("user_id")
        self.clear_cookie("role")
        self.write(json.dumps({'status': 'success'}))

class ProductsHandler(BaseHandler):
    def get(self):
        try:
            conn = self.get_db()
            cur = conn.cursor(pymysql.cursors.DictCursor)
            cur.execute("SELECT * FROM products")
            products = cur.fetchall()

            # Convert price
            for p in products:
                p['price'] = float(p['price'])

            self.write(json.dumps({'products': products}))

        except Exception as e:
            self.write(json.dumps({'error': str(e)}))
        finally:
            conn.close()

    def post(self):  # Admin add product
        if not self.is_admin():
            self.set_status(403)
            self.write(json.dumps({'error': 'Admin only'}))
            return
        try:
            name = self.get_argument('name')
            price = float(self.get_argument('price'))
            description = self.get_argument('description')
            image_path = None
            if 'image' in self.request.files:
                file_info = self.request.files['image'][0]
                image_path = self.save_uploaded_file(file_info)
            with self.get_db() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        "INSERT INTO products (name, price, description, image_url) VALUES (%s, %s, %s, %s)",
                        (name, price, description, image_path)
                    )
                    conn.commit()
                    self.write(json.dumps({'status': 'success'}))
        except Exception as e:
            self.set_status(400)
            self.write(json.dumps({'error': str(e)}))

class ProductHandler(BaseHandler):
    def get(self, product_id):
        try:
            conn = self.get_db()

            # IMPORTANT: Do NOT use "with conn.cursor()"
            cur = conn.cursor(pymysql.cursors.DictCursor)

            cur.execute("SELECT * FROM products WHERE id = %s", (product_id,))
            product = cur.fetchone()

            if not product:
                self.set_status(404)
                self.write({"error": "Product not found"})
                return

            # Convert decimal to float
            product["price"] = float(product["price"])

            self.write({"product": product})

        except Exception as e:
            self.write({"error": str(e)})
        finally:
            try:
                cur.close()
                conn.close()
            except:
                pass

class CartHandler(BaseHandler):

    def get(self):
        user_id = self.get_cookie("user_id")
        if not user_id:
            self.write({"cart": []})
            return

        conn = self.get_db()
        cur = conn.cursor(pymysql.cursors.DictCursor)

        cur.execute("""
            SELECT c.id, c.product_id, c.quantity,
                   p.name, p.price, p.description, p.image_url
            FROM cart c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = %s
        """, (user_id,))
        
        cart_items = cur.fetchall()

        for item in cart_items:
            item["price"] = float(item["price"])

        self.write({"cart": cart_items})

    def post(self):
        user_id = self.get_cookie("user_id")

        if not user_id:
            self.set_status(401)
            self.write({"error": "Not logged in"})
            return

        data = tornado.escape.json_decode(self.request.body)
        product_id = data["product_id"]
        quantity = data.get("quantity", 1)

        conn = self.get_db()
        cur = conn.cursor(pymysql.cursors.DictCursor)

        cur.execute(
            "SELECT id, quantity FROM cart WHERE user_id=%s AND product_id=%s",
            (user_id, product_id)
        )
        item = cur.fetchone()

        if item:
            cur.execute(
                "UPDATE cart SET quantity=%s WHERE id=%s",
                (item["quantity"] + quantity, item["id"])
            )
        else:
            cur.execute(
                "INSERT INTO cart (user_id, product_id, quantity) VALUES (%s,%s,%s)",
                (user_id, product_id, quantity)
            )

        conn.commit()
        self.write({"status": "success"})

class DeleteCartHandler(BaseHandler):
    def delete(self, product_id):
        user_id_str = self.get_cookie("user_id")
        if not user_id_str:
            self.set_status(401)
            self.write(json.dumps({'error': 'Not logged in'}))
            return
        user_id = int(user_id_str)
        try:
            product_id = int(product_id)
            with self.get_db() as conn:
                with conn.cursor() as cur:
                    cur.execute("DELETE FROM cart WHERE user_id = %s AND product_id = %s", (user_id, product_id))
                    conn.commit()
                    self.write(json.dumps({'status': 'success'}))
        except Exception as e:
            self.set_status(400)
            self.write(json.dumps({'error': str(e)}))

class OrderHandler(BaseHandler):
    def post(self):
        user_id = self.get_cookie("user_id")
        if not user_id:
            self.set_status(401)
            self.write({"error": "Not logged in"})
            return

        conn = self.get_db()
        cur = conn.cursor(pymysql.cursors.DictCursor)

        # Fetch cart items for user
        cur.execute("""
            SELECT c.product_id, c.quantity, p.price
            FROM cart c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = %s
        """, (user_id,))
        cart_items = cur.fetchall()

        if not cart_items:
            self.write({"error": "Cart is empty"})
            return

        # Calculate total amount
        total_amount = sum(item["price"] * item["quantity"] for item in cart_items)

        # Create order
        cur.execute(
            "INSERT INTO orders (user_id, total_amount, status) VALUES (%s,%s,'pending')",
            (user_id, total_amount)
        )
        order_id = cur.lastrowid

        # Insert order items
        for item in cart_items:
            cur.execute(
                "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (%s,%s,%s,%s)",
                (order_id, item["product_id"], item["quantity"], item["price"])
            )

        # Clear cart
        cur.execute("DELETE FROM cart WHERE user_id=%s", (user_id,))
        conn.commit()

        self.write({"status": "success", "order_id": order_id})

class OrdersListHandler(BaseHandler):
    def get(self):
        try:
            user_id = self.get_cookie("user_id")
            if not user_id:
                self.set_status(401)
                self.write({"error": "Not logged in"})
                return

            conn = self.get_db()
            cur = conn.cursor(pymysql.cursors.DictCursor)

            # Get basic order info
            cur.execute("""
                SELECT id, total_amount, status, created_at
                FROM orders
                WHERE user_id = %s
                ORDER BY created_at DESC
            """, (user_id,))
            orders = cur.fetchall()

            # Add product names for each order
            for o in orders:
                o["total_amount"] = float(o["total_amount"])
                o["created_at"] = o["created_at"].strftime("%Y-%m-%d %H:%M:%S")

                cur.execute("""
                    SELECT p.name
                    FROM order_items oi
                    JOIN products p ON oi.product_id = p.id
                    WHERE oi.order_id = %s
                """, (o["id"],))

                items = cur.fetchall()
                o["products"] = ", ".join([item["name"] for item in items])

            self.write({"orders": orders})

        except Exception as e:
            self.write({"error": str(e)})
        finally:
            try:
                cur.close()
                conn.close()
            except:
                pass

def make_app():
    return tornado.web.Application([
        (r"/register", RegisterHandler),
        (r"/login", LoginHandler),
        (r"/logout", LogoutHandler),
        (r"/products", ProductsHandler),
        (r"/products/([0-9]+)", ProductHandler),
        (r"/cart", CartHandler),
        (r"/cart/([0-9]+)", DeleteCartHandler),
        (r"/order", OrderHandler),
        (r"/orders", OrdersListHandler),
        (r"/uploads/(.*)", tornado.web.StaticFileHandler, {"path": UPLOAD_DIR}),
    ])

if __name__ == "__main__":
    app = make_app()
    app.listen(8888)
    print("Backend server running on http://localhost:8888")
    tornado.ioloop.IOLoop.current().start()