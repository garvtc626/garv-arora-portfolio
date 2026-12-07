
from database import client

try:
    client.admin.command("ping")
    print("MongoDB connected successfully!")

except Exception as e:
    print("MongoDB connection failed!")
    print(e)

finally:
    client.close()
