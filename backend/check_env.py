
import os
from dotenv import dotenv_values

env_path = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    ".env"
)

print("\n--- ENV DIAGNOSTIC ---")
print("File exists:", os.path.exists(env_path))
print("File path:", env_path)

values = dotenv_values(env_path)

print("ADMIN_USERNAME loaded:", bool(values.get("ADMIN_USERNAME")))
print("ADMIN_PASSWORD_HASH loaded:", bool(values.get("ADMIN_PASSWORD_HASH")))
print("SECRET_KEY loaded:", bool(values.get("SECRET_KEY")))

print("\nAll required variables:")
required = [
    "ADMIN_USERNAME",
    "ADMIN_PASSWORD_HASH",
    "SECRET_KEY"
]

for key in required:
    print(key, "=", "FOUND" if values.get(key) else "MISSING")

print("----------------------")
