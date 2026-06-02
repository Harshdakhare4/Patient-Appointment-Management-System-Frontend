const BASE_URL = "http://localhost:8081/api/auth";

// ========================
// ✅ ROLE-BASED FIELDS
// ========================
const roleSelect = document.getElementById("role");
const extraFields = document.getElementById("extraFields");

if (roleSelect) {
  roleSelect.addEventListener("change", () => {
    const role = roleSelect.value;
    let html = "";

    if (role === "PATIENT") {
      html = `
        <input type="text" id="phone" placeholder="Phone" required class="form-control mb-2">
        <input type="text" id="address" placeholder="Address" required class="form-control mb-2">
        <input type="date" id="dob" required class="form-control mb-2">
      `;
    }

    else if (role === "DOCTOR") {
      html = `
        <input type="text" id="phone" placeholder="Phone" required class="form-control mb-2">
        <input type="text" id="specialization" placeholder="Specialization" required class="form-control mb-2">
        <input type="time" id="start" required class="form-control mb-2">
        <input type="time" id="end" required class="form-control mb-2">
      `;
    }

    else if (role === "ADMIN") {
      html = `
        <input type="text" id="adminRole" placeholder="Admin Role" required class="form-control mb-2">
      `;
    }

    extraFields.innerHTML = html;
  });

  // trigger initially
  roleSelect.dispatchEvent(new Event("change"));
}


// ========================
// ✅ REGISTER
// ========================
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const messageEl = document.getElementById("message");
    const role = document.getElementById("role").value;

    if (!role) {
      messageEl.innerText = "Please select a role!";
      messageEl.className = "message error";
      return;
    }

    let data = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value.trim(),
      role: role.toUpperCase()
    };

    if (role === "PATIENT") {
      data.phone = document.getElementById("phone").value.trim();
      data.address = document.getElementById("address").value.trim();
      data.dob = document.getElementById("dob").value;
    }

    else if (role === "DOCTOR") {
      data.phone = document.getElementById("phone").value.trim();
      data.specialization = document.getElementById("specialization").value.trim();
      data.startTime = document.getElementById("start").value;
      data.endTime = document.getElementById("end").value;
    }

    else if (role === "ADMIN") {
      data.adminRole = document.getElementById("adminRole").value.trim();
    }

    try {
      const response = await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      const result = await response.text();

      if (response.ok) {
        messageEl.innerText = "Registration successful!"; 
        messageEl.className = "message success";
        registerForm.reset(); 
        if (roleSelect) {
           roleSelect.value = "";
        }
      } else {
        messageEl.innerText = result || "Registration failed!";
        messageEl.className = "message error";
      }

    } catch (error) {
      console.error("Full error:", error);
      messageEl.innerText = "Server error! Check console.";
    }
  });
}


// ========================
// ✅ DYNAMIC LOGIN
// ========================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const messageEl = document.getElementById("loginMessage");

    const data = {
      email: document.getElementById("loginEmail").value.trim(),
      password: document.getElementById("loginPassword").value.trim(),
      role: document.getElementById("loginRole").value
    };

    try {
      const response = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });
     
      const result = await response.text();

      if (response.ok) {
        messageEl.className = "message success";
        messageEl.innerText = "Login Successful!";

        // Log response directly to browser developer tab
        console.log("---  LIVE BACKEND DATABASE PAYLOAD ---");
        console.log(result);

        try {
          // 🎯 Parse real database entity model values exclusively
          const userData = JSON.parse(result);
          
          console.log("--- 👤 PARSED DATABASE OBJECT REPLICATED ---");
          console.table(userData);

          // Save the live user record properties to memory
          localStorage.setItem("loggedInDoctor", JSON.stringify(userData));

          // 🔀 DYNAMIC ROUTING: Determines landing route dynamically via backend role parameter
          const userRole = (userData.role || data.role).toUpperCase();

          if (userRole === "DOCTOR") {
              window.location.href = "doctorDashboard.html";
          } else if (userRole === "PATIENT") {
              window.location.href = "patientDashboard.html";
          } else if (userRole === "ADMIN") {
              window.location.href = "adminDashboard.html";
          } else {
              // Standard fallback dashboard if role naming differs
              window.location.href = "doctorDashboard.html";
          }

        } catch (sessionError) {
          console.error("Session configuration failed:", sessionError);
          messageEl.innerText = "Error parsing profile mapping object from database.";
          messageEl.className = "message error";
        }
      } else {
        try {
          const errorObj = JSON.parse(result);
          messageEl.innerText = errorObj.message || "Login Failed!";
        } catch (jsonError) {
          messageEl.innerText = result || "Login Failed!";
        }
        messageEl.className = "message error";
      }

    } catch (error) {
      console.error("Login Error:", error);
      messageEl.innerText = "Unable to connect to server. Please check your backend.";
      messageEl.className = "message error";
    }
  });
}
