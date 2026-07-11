import traceback
import sys

try:
    import app.main
    print("Success")
except Exception as e:
    print("FAILED")
    print(traceback.format_exc())
