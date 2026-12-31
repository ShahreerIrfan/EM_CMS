"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Users, Mail, Phone, Briefcase } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import type { Employee } from "@/types/expense";
import { createEmployeeAction, updateEmployeeAction, deleteEmployeeAction } from "@/app/actions/employees";

const emptyForm = { name: "", email: "", password: "", phone: "", designation: "" };

export default function EmployeesClient({ initialEmployees }: { initialEmployees: Employee[] }) {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(emp: Employee) {
    setEditingId(emp.id);
    setForm({ name: emp.name, email: emp.email, password: "", phone: emp.phone || "", designation: emp.designation || "" });
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave() {
    setFormError("");
    if (!form.name.trim()) {
      setFormError("Name is required");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const result = await updateEmployeeAction(editingId, {
          name: form.name,
          phone: form.phone,
          designation: form.designation,
          ...(form.password && { password: form.password }),
        });
        if ("error" in result) {
          setFormError(result.error);
          return;
        }
        setEmployees((prev) => prev.map((e) => (e.id === editingId ? result : e)));
        showToast("Employee updated successfully");
      } else {
        if (!form.email.trim() || !form.password) {
          setFormError("Email and password are required");
          return;
        }
        const result = await createEmployeeAction({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          designation: form.designation,
        });
        if ("error" in result) {
          setFormError(result.error);
          return;
        }
        setEmployees((prev) => [result, ...prev]);
        showToast("Employee account created successfully");
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    const ok = await deleteEmployeeAction(deleteId);
    if (!ok) {
      showToast("Could not delete this employee", "error");
    } else {
      setEmployees((prev) => prev.filter((e) => e.id !== deleteId));
      showToast("Employee deleted successfully");
    }
    setDeleteId(null);
  }

  return (
    <div className="max-w-[1000px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          <p className="text-sm text-gray-500 mt-1">
            Create and manage employee login accounts. Employees can only submit new expenses.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#1a7a4c] hover:bg-[#145c39] text-white rounded-lg transition-colors text-sm font-medium shadow-sm"
        >
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {employees.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <Users size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-500">No employee accounts yet. Add one to let them submit expenses.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {employees.map((emp) => (
            <div key={emp.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#1a7a4c]/10 text-[#1a7a4c] flex items-center justify-center font-semibold">
                    {emp.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{emp.name}</h3>
                    {emp.designation && <p className="text-xs text-gray-500">{emp.designation}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(emp)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                    <Pencil size={14} className="text-gray-400" />
                  </button>
                  <button
                    onClick={() => setDeleteId(emp.id)}
                    className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-gray-400" />
                  {emp.email}
                </div>
                {emp.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-gray-400" />
                    {emp.phone}
                  </div>
                )}
                {emp.designation && (
                  <div className="flex items-center gap-2">
                    <Briefcase size={14} className="text-gray-400" />
                    {emp.designation}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Employee" : "Add New Employee"}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          {formError && <p className="text-xs text-red-500">{formError}</p>}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Rahim Uddin"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              type="email"
              value={form.email}
              disabled={!!editingId}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="employee@eezzymart.com"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c] disabled:bg-gray-50 disabled:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {editingId ? "New Password (leave blank to keep current)" : "Password"}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone (optional)</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="01XXXXXXXXX"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Designation (optional)</label>
            <input
              type="text"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder="e.g., Sales Executive"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving || !form.name.trim()}
              className="flex-1 px-4 py-2.5 bg-[#1a7a4c] hover:bg-[#145c39] disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? "Saving..." : editingId ? "Save Changes" : "Create Account"}
            </button>
            <button
              onClick={() => setModalOpen(false)}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message="Are you sure you want to delete this employee account? They will no longer be able to log in."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
