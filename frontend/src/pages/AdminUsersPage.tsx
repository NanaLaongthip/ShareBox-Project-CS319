import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../api/client";

const roles = {
  ADMIN: "เจ้าหน้าที่",
  USER: "ผู้ใช้ทั่วไป",
} as const;

export function AdminUsersPage() {
  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: api.adminUsers,
  });

  return (
    <main className="page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">ShareBox / Users</p>
          <h1>ผู้ใช้ในระบบ</h1>
          <p className="lede">รายชื่อผู้ใช้ทั่วไปและเจ้าหน้าที่</p>
        </div>
        <Link className="secondary" to="/admin">
          กลับไปจัดการระบบ
        </Link>
      </section>

      <section className="admin-section">
        <div className="section-title">
          <div>
            <h2>รายชื่อสมาชิกทั้งหมด</h2>
            <p>ข้อมูลบัญชีและบทบาทผู้ใช้งานในระบบ</p>
          </div>
          <span>{users.data?.length ?? 0} คน</span>
        </div>

        {users.isLoading && <div className="state-card">กำลังโหลดผู้ใช้</div>}

        {users.isError && (
          <div className="state-card error">
            โหลดผู้ใช้ไม่สำเร็จ{" "}
            <button className="primary" onClick={() => void users.refetch()}>
              ลองใหม่
            </button>
          </div>
        )}

        {users.data && (
          <div className="user-table-wrap">
            <table className="user-table">
              <thead>
                <tr>
                  <th>ชื่อ</th>
                  <th>อีเมล</th>
                  <th>บทบาท</th>
                  <th>องค์กร</th>
                  <th>เข้าร่วมเมื่อ</th>
                </tr>
              </thead>
              <tbody>
                {users.data.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role role-${user.role.toLowerCase()}`}>
                        {roles[user.role]}
                      </span>
                    </td>
                    <td>{user.orgName || "—"}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString("th-TH")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
