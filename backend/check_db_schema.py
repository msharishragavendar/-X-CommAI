import sqlite3
import os

# Correct path based on database.py logic
DB_PATH = r"c:\Users\ragav\OneDrive\Desktop\x-commai\backend\sessions.db"

def check_schema():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        # Try one level up just in case
        alt_path = r"c:\Users\ragav\OneDrive\Desktop\x-commai\sessions.db"
        if os.path.exists(alt_path):
             print(f"Found it at alternative path: {alt_path}")
        return
        
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    print("\n--- Users Table Schema ---")
    try:
        cursor.execute("PRAGMA table_info(users)")
        rows = cursor.fetchall()
        if not rows:
            print("Table 'users' NOT FOUND or EMPTY")
        for row in rows:
            print(dict(row))
    except Exception as e:
        print(f"Error checking users table: {e}")
        
    print("\n--- Sessions Table Schema ---")
    try:
        cursor.execute("PRAGMA table_info(sessions)")
        rows = cursor.fetchall()
        if not rows:
            print("Table 'sessions' NOT FOUND or EMPTY")
        for row in rows:
            print(dict(row))
    except Exception as e:
        print(f"Error checking sessions table: {e}")
        
    conn.close()

if __name__ == "__main__":
    check_schema()
