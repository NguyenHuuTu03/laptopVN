import { Button, Form, Input, notification, Spin } from "antd";
import TextArea from "antd/es/input/TextArea";
import "./RoleEdit.scss";
import { useState } from "react";
import { getRole, patchRole } from "../../../../services/admin/role.services";
import { Link, useParams } from "react-router-dom";
import { useEffect } from "react";
import PermissionTable from "../../../../components/admin/PermissionTable/PermissionTable";

function RoleEdit() {
  const [loading, setLoading] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const { roleId } = useParams();
  const [form] = Form.useForm();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const result = await getRole(roleId);
        if (result.code === 200) {
          const data = result.data.role;
          form.setFieldsValue({
            title: data.title,
            description: data.description,
          });
          setPermissions(data.permissions || []);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [form, roleId]);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const result = await patchRole(roleId, {
        ...values,
        permissions,
      });
      if (result.code === 200) {
        notification.success({
          title: result.message,
        });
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
      <div className="role-edit">
        <div className="role-edit__header">
          <div className="role-edit__title">
            <h1>Chỉnh sửa nhóm quyền</h1>
          </div>
          <div className="role-edit__nav">
            <Link to="/admin/roles" className="role-edit__back">
              <i className="fa-solid fa-arrow-left"></i>
              Quay lại
            </Link>

            <Button
              loading={loading}
              className="role-edit__save"
              type="primary"
              htmlType="submit"
              form="role-edit__form"
            >
              <i className="fa-solid fa-floppy-disk"></i>
              <p>Lưu thay đổi</p>
            </Button>
          </div>
        </div>

        <div className="role-edit__main">
          <div className="role-edit__main-title">
            <h3>Thông tin nhóm quyền</h3>
          </div>

          <Spin spinning={loading}>
            <Form
              id="role-edit__form"
              layout="vertical"
              onFinish={handleSubmit}
              form={form}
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
export default RoleEdit;
