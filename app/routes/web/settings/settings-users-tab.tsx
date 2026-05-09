import { useState, useEffect } from "react";
import { Button } from "~/components/ui/button";

type User = {
  id: string;
  username: string;
  role: string;
  createdAt: string;
};

export function SettingsUsersTab({ isAdmin }: { isAdmin: boolean }) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "operator",
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.ok) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.ok) {
        setShowAddDialog(false);
        setFormData({ username: "", password: "", role: "operator" });
        fetchUsers();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    
    try {
      const payload: any = { id: editUser.id, username: formData.username, role: formData.role };
      if (formData.password) {
        payload.password = formData.password;
      }

      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.ok) {
        setEditUser(null);
        setFormData({ username: "", password: "", role: "operator" });
        fetchUsers();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Yakin ingin menghapus user ini?")) {
      try {
        const res = await fetch("/api/users", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        const data = await res.json();
        if (data.ok) {
          fetchUsers();
        } else {
          alert(data.error);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const startEdit = (user: User) => {
    setEditUser(user);
    setFormData({
      username: user.username,
      password: "",
      role: user.role,
    });
    setShowAddDialog(false);
  };

  const cancelEditAdd = () => {
    setEditUser(null);
    setShowAddDialog(false);
    setFormData({ username: "", password: "", role: "operator" });
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#abadaf]/15 bg-white p-8">
        <p className="text-sm text-[#595c5e]">Memuat pengaturan...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF] flex items-center justify-between">
          <div>
            <h3 className="text-xs-sm font-medium text-[#1A1D23]">Anggota tim</h3>
            <p className="text-xs-sm text-[#6B7280] mt-0.5">Kelola akses pengguna</p>
          </div>
          {isAdmin && !showAddDialog && !editUser && (
            <Button 
              onClick={() => setShowAddDialog(true)}
              className="bg-[#2196F3] hover:bg-[#1976D2] text-white text-xs-sm font-medium h-7 px-3 border-none"
            >
              + Undang pengguna
            </Button>
          )}
        </div>

        {showAddDialog && (
          <div className="p-4 bg-[#F8FAFC] border-b border-[#E5E9EF]">
             <form onSubmit={handleAddSubmit} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Username"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs bg-white outline-none"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs bg-white outline-none"
                  />
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs bg-white outline-none"
                  >
                    <option value="operator">Operator</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={cancelEditAdd} className="text-xs-sm text-[#6B7280] font-medium">Batal</button>
                  <button type="submit" className="text-xs-sm text-[#2196F3] font-bold">Tambah User</button>
                </div>
             </form>
          </div>
        )}

        <div className="flex flex-col">
          {users.map((u) => (
            <div key={u.id} className="flex items-center justify-between px-[18px] py-3 border-b border-[#E5E9EF] last:border-b-0">
               {editUser?.id === u.id ? (
                 <form onSubmit={handleEditSubmit} className="flex flex-1 items-center gap-3">
                    <input
                      type="text"
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="border border-[#E5E9EF] rounded-md px-2 py-1 text-xs-sm flex-1"
                    />
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="border border-[#E5E9EF] rounded-md px-2 py-1 text-xs-sm"
                    >
                      <option value="operator">Operator</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button type="submit" className="text-xs-sm text-[#2196F3] font-bold">Simpan</button>
                    <button type="button" onClick={cancelEditAdd} className="text-xs-sm text-[#6B7280]">Batal</button>
                 </form>
               ) : (
                 <>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-[#667eea] flex items-center justify-center text-xs font-bold text-white uppercase">
                      {u.username.substring(0, 2)}
                    </div>
                    <div>
                      <div className="text-xs-sm font-medium text-[#1A1D23]">{u.username}</div>
                      <div className="text-xs-sm text-[#6B7280]">{u.role} · Dibuat {new Date(u.createdAt).toLocaleDateString("id-ID")}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {isAdmin && (
                      <>
                        <button onClick={() => startEdit(u)} className="text-xs-sm text-[#2196F3] font-medium hover:underline">Edit</button>
                        <button onClick={() => handleDelete(u.id)} className="text-xs-sm text-red-500 font-medium hover:underline">Hapus</button>
                      </>
                    )}
                  </div>
                 </>
               )}
            </div>
          ))}
          {users.length === 0 && (
            <div className="px-[18px] py-8 text-center text-[#6B7280] text-xs">Belum ada data user.</div>
          )}
        </div>
      </div>
    </div>
  );
}