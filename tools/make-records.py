"""Writes src/services/mockApi/data/records.json: 200 fictional customer records.

Run from the project root:  python tools/make-records.py
The output is the same every time (fixed seed).
"""
import json
import random
from datetime import datetime, timedelta

rnd = random.Random(42)
FIRST = "Aarav Aditi Ajay Ananya Arjun Bhavna Chirag Deepa Dev Divya Esha Farhan Gauri Harish Isha Jaya Kabir Kavya Kiran Lakshmi Manish Meera Mohan Nandini Neha Nikhil Omkar Pooja Pranav Priya Rahul Rekha Ritu Rohan Sahil Sana Sneha Tanvi Varun Yash".split()
LAST = "Bhat Chandran Das Desai Ghosh Gowda Gupta Iyer Jain Joshi Kapoor Kulkarni Mehta Menon Mishra Nair Patel Pillai Rao Reddy Saxena Shah Sharma Singh Verma".split()
CITY = "Bengaluru Chennai Delhi Hyderabad Jaipur Kochi Kolkata Lucknow Mumbai Pune".split()
CATEGORY = ["Standard"] * 9 + ["Premium"] * 6 + ["Business"] * 4 + ["Trial"] * 3
STATUS = ["active"] * 12 + ["pending"] * 4 + ["inactive"] * 3 + ["suspended"]

names = [f"{f} {l}" for f in FIRST for l in LAST]
rnd.shuffle(names)
start = datetime(2025, 1, 6, 9)
rows = []
for i, name in enumerate(names[:200], 1):
    status = rnd.choice(STATUS)
    category = rnd.choice(CATEGORY)
    orders = 0 if category == "Trial" else rnd.randint(1, 48)
    rows.append({
        "id": i,
        "name": name,
        "email": f"{name.lower().replace(' ', '.')}@yourdomain.com",
        "phone": "+91 9876XXXXXX",
        "city": rnd.choice(CITY),
        "status": status,
        "category": category,
        "orders": orders,
        "amount": orders * rnd.randint(350, 4200),
        "created_at": (start + timedelta(minutes=rnd.randint(0, 700 * 24 * 60))).strftime("%Y-%m-%dT%H:%M:00Z"),
    })
with open("src/services/mockApi/data/records.json", "w", encoding="utf-8", newline="\n") as f:
    f.write("[\n" + ",\n".join("  " + json.dumps(r) for r in rows) + "\n]\n")
print(len(rows), "records")
