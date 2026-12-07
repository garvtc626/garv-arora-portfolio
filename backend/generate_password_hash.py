
from getpass import getpass
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()

password = getpass("Enter your admin password: ")
confirm_password = getpass("Confirm your admin password: ")

if password != confirm_password:
    print("Passwords do not match!")
else:
    hashed_password = password_hash.hash(password)

    print("\nYour password hash is:")
    print(hashed_password)
