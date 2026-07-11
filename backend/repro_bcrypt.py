from passlib.context import CryptContext
import sys

def test_hash():
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    password = "testpassword123"
    print(f"Testing password: {password} (len={len(password)})")
    try:
        h = pwd_context.hash(password)
        print(f"Hashed Successfully: {h}")
    except Exception as e:
        print(f"Error hashing password: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_hash()
