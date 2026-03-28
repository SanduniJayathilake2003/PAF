const API_URL = "/api/members";

document.addEventListener("DOMContentLoaded", () => {
  loadMembers();

  document.getElementById("memberForm").addEventListener("submit", handleFormSubmit);
  document.getElementById("searchInput").addEventListener("input", filterMembers);
});

let allMembers = [];

async function loadMembers() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Failed to fetch members");

    allMembers = await response.json();
    renderMembers(allMembers);
  } catch (error) {
    console.error("Error loading members:", error);
    alert("Could not load members");
  }
}

function renderMembers(members) {
  const tableBody = document.getElementById("memberTableBody");

  if (!members || members.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="no-data">No members found</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = members
    .map(
      (member) => `
      <tr>
        <td>${member.id ?? ""}</td>
        <td>${member.name ?? ""}</td>
        <td>${member.email ?? ""}</td>
        <td>${member.phone ?? ""}</td>
        <td>${member.membershipType ?? ""}</td>
        <td>${member.status ?? ""}</td>
        <td>
          <button class="btn edit" onclick="editMember(${member.id})">Edit</button>
          <button class="btn delete" onclick="deleteMember(${member.id})">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const memberId = document.getElementById("memberId").value;

  const memberData = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    membershipType: document.getElementById("membershipType").value,
    status: document.getElementById("status").value
  };

  try {
    let response;

    if (memberId) {
      response = await fetch(`${API_URL}/${memberId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memberData)
      });
    } else {
      response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memberData)
      });
    }

    if (!response.ok) throw new Error("Save failed");

    resetForm();
    loadMembers();
    alert(memberId ? "Member updated successfully" : "Member added successfully");
  } catch (error) {
    console.error("Error saving member:", error);
    alert("Could not save member");
  }
}

async function editMember(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) throw new Error("Failed to fetch member");

    const member = await response.json();

    document.getElementById("memberId").value = member.id;
    document.getElementById("name").value = member.name || "";
    document.getElementById("email").value = member.email || "";
    document.getElementById("phone").value = member.phone || "";
    document.getElementById("membershipType").value = member.membershipType || "";
    document.getElementById("status").value = member.status || "";

    document.getElementById("formTitle").textContent = "Update Member";
  } catch (error) {
    console.error("Error editing member:", error);
    alert("Could not fetch member details");
  }
}

async function deleteMember(id) {
  const confirmDelete = confirm("Are you sure you want to delete this member?");
  if (!confirmDelete) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE"
    });

    if (!response.ok) throw new Error("Delete failed");

    loadMembers();
    alert("Member deleted successfully");
  } catch (error) {
    console.error("Error deleting member:", error);
    alert("Could not delete member");
  }
}

function resetForm() {
  document.getElementById("memberForm").reset();
  document.getElementById("memberId").value = "";
  document.getElementById("formTitle").textContent = "Add Member";
}

function filterMembers() {
  const keyword = document.getElementById("searchInput").value.toLowerCase();

  const filtered = allMembers.filter((member) =>
    (member.name || "").toLowerCase().includes(keyword)
  );

  renderMembers(filtered);
}