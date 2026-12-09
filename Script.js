
const $ = id => document.getElementById(id);

// Browser storage
const STORAGE_KEY = "emergencyManagerData";

let data = {
  profile: {},
  contacts: [],
  medical: {}
};

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) data = { ...data, ...JSON.parse(saved) };
} catch {
  alert("Saved data could not be read.");
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    alert("Could not save data. Browser storage may be full.");
  }
}

// Profile
$("profileForm").addEventListener("submit", e => {
  e.preventDefault();

  data.profile = {
    name: $("name").value.trim(),
    blood: $("blood").value,
    age: $("age").value,
    address: $("address").value.trim()
  };

  saveData();
  alert("Profile saved successfully.");
});

// Medical information
$("medicalForm").addEventListener("submit", e => {
  e.preventDefault();

  data.medical = {
    allergies: $("allergies").value,
    conditions: $("conditions").value,
    medications: $("medications").value,
    notes: $("notes").value
  };

  saveData();
  alert("Medical information saved.");
});

// Contacts
$("contactForm").addEventListener("submit", e => {
  e.preventDefault();

  const name = $("contactName").value.trim();
  const phone = $("contactPhone").value.trim();

  if (!name || !/^[+\d\s()-]{7,20}$/.test(phone)) {
    alert("Enter a valid contact name and phone number.");
    return;
  }

  data.contacts.push({
    id: crypto.randomUUID(),
    name,
    phone
  });

  saveData();
  renderContacts();
  e.target.reset();
});

function renderContacts() {
  const list = $("contactList");
  list.replaceChildren();

  data.contacts.forEach(contact => {
    const row = document.createElement("div");
    row.className = "contact";

    const details = document.createElement("div");
    const title = document.createElement("strong");
    const number = document.createElement("p");

    title.textContent = contact.name;
    number.textContent = contact.phone;
    details.append(title, number);

    const actions = document.createElement("div");
    actions.className = "contact-actions";

    const call = document.createElement("a");
    call.className = "call-btn";
    call.textContent = "Call";
    call.href = "tel:" + contact.phone.replace(/[^\d+]/g, "");

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "Delete";

    remove.addEventListener("click", () => {
      data.contacts = data.contacts.filter(
        c => c.id !== contact.id
      );
      saveData();
      renderContacts();
    });

    actions.append(call, remove);
    row.append(details, actions);
    list.append(row);
  });
}

// Load existing information
function loadData() {
  const p = data.profile;
  $("name").value = p.name || "";
  $("blood").value = p.blood || "";
  $("age").value = p.age || "";
  $("address").value = p.address || "";

  const m = data.medical;
  $("allergies").value = m.allergies || "";
  $("conditions").value = m.conditions || "";
  $("medications").value = m.medications || "";
  $("notes").value = m.notes || "";

  renderContacts();
}

// Export information as JSON
$("exportBtn").addEventListener("click", () => {
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "emergency-information.json";
  link.click();

  URL.revokeObjectURL(url);
});

loadData();
