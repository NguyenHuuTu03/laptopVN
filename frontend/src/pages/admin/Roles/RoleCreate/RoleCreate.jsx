import { Button, Form, Input, notification, Spin } from "antd";
import TextArea from "antd/es/input/TextArea";
import "./RoleCreate.scss";
import { useState } from "react";
import { postRole } from "../../../../services/admin/role.services";
import { Link, useNavigate } from "react-router-dom";
import PermissionTable from "../../../../components/admin/PermissionTable/PermissionTable";

function RoleCreate() {
  const [loading, setLoading] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const result = await postRole({
        ...values,
        permissions,
      });
      if (result.code === 200) {
        notification.success({
          title: result.message,
        });
        navigate("/admin/roles");
      } else {
        notification.error({
          title: result.message,
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <div className="role-create">
        <div className="role-create__header">
          <div className="role-create__title">
            <h1>Thêm nhóm quyền</h1>
          </div>
          <div className="role-create__nav">
            <Link to="/admin/roles" className="role-create__back">
              <i className="fa-solid fa-arrow-left"></i>
              Quay lại
            </Link>
            <Button
              loading={loading}
              className="role-create__save"
              type="primary"
              htmlType="submit"
              form="role-create__form"
            >
              <i className="fa-solid fa-floppy-disk"></i>
              <p>Lưu thay đổi</p>
            </Button>
          </div>
        </div>

        <div className="role-create__main">
          <div className="role-create__main-title">
            <h3>Thông tin nhóm quyền</h3>
          </div>

          <Spin spinning={loading}>
            <Form
              id="role-create__form"
              layout="vertical"
              onFinish={handleSubmit}
            >
              <Form.Item
                label="Tên nhóm quyền"
                name="title"
                rules={[
                  {
                    required: true,
                    message: "Vui lòng nhập tên nhóm quyền!",
                  },
                ]}
              >
                <Input placeholder="Nhập tên nhóm quyền" />
              </Form.Item>
              <Form.Item label="Mô tả" name="description">
                <TextArea rows={3} />
              </Form.Item>
              <Form.Item label="Phân quyền">
                <div className="admin-permissions__table">
                  <PermissionTable
                    permissions={permissions}
                    onChange={setPermissions}
                  />
                </div>
              </Form.Item>
            </Form>
          </Spin>
        </div>
      </div>
    </>
  );
}
export default RoleCreate;
