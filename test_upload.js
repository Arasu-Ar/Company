const fs = require('fs');
const path = require('path');

async function testUpload() {
  try {
    // 1. Login
    console.log("Logging in...");
    const loginRes = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin'
      })
    });
    const loginData = await loginRes.json();
    const token = loginData.accessToken;
    console.log("Token obtained:", token);

    // 2. Create dummy image
    const dummyPath = path.join(__dirname, 'dummy.png');
    fs.writeFileSync(dummyPath, 'fake-image-data-for-testing');
    const fileBuffer = fs.readFileSync(dummyPath);
    const blob = new Blob([fileBuffer], { type: 'image/png' });

    // 3. Upload Work
    const form = new FormData();
    form.append('title', 'Test title');
    form.append('description', 'Test desc');
    form.append('link', 'http://example.com');
    form.append('image', blob, 'dummy.png');

    console.log("Uploading...");
    const uploadRes = await fetch('http://localhost:5000/api/works', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: form
    });

    const data = await uploadRes.json();
    if (!uploadRes.ok) {
      console.error("Upload Failed with status", uploadRes.status);
      console.error("Response data:", data);
    } else {
      console.log("Upload Success:", data);
    }
  } catch (err) {
    console.error("Error:", err.message);
  }
}

testUpload();
