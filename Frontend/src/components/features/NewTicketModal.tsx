import React from 'react';
import { Modal, Form, Input, Select, Divider } from 'antd';
import { users } from '../../app/data/SampleData';

const { TextArea } = Input;

// กำหนดประเภทข้อมูลที่จะส่งกลับหลังสร้างเสร็จ
export interface NewTicketValues {
  title: string;
  description: string;
  category: string;
  priority: string;
}

interface NewTicketModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (values: NewTicketValues) => void;
}

const NewTicketModal: React.FC<NewTicketModalProps> = ({ open, onClose, onCreate }) => {
  const [form] = Form.useForm();

  // ฟังก์ชันเมื่อกดยืนยันการสร้าง (OK)
  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        onCreate(values); // ส่งค่ากลับไปที่ Parent
        form.resetFields(); // ล้างฟอร์ม
      })
      .catch((info) => {
        console.log('Validate Failed:', info);
      });
  };

  // ฟังก์ชันเมื่อกดยกเลิก (Cancel)
  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={<span className="text-lg font-bold text-gray-800">Create New Ticket</span>}
      centered
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="Create Ticket"
      cancelText="Cancel"
      okButtonProps={{ className: 'bg-[#4e56c0] hover:bg-[#4249aa]' }}
    >
      <Divider className="my-3" />
      
      <Form
        form={form}
        layout="vertical"
        name="new_ticket_form"
        initialValues={{ priority: 'Low', category: 'Others' }}
      >
        {/* หัวข้อปัญหา */}
        <Form.Item
          name="title"
          label={<span className="font-semibold text-gray-700">Subject</span>}
          rules={[{ required: true, message: 'Please enter the ticket subject!' }]}
        >
          <Input placeholder="Describe the issue shortly..." className="rounded-lg" />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          {/* หมวดหมู่ */}
          <Form.Item
            name="category"
            label={<span className="font-semibold text-gray-700">Category</span>}
            rules={[{ required: true }]}
          >
            <Select className="w-full" popupClassName="rounded-lg">
              <Select.Option value="General">General</Select.Option>
              <Select.Option value="Hardware">Hardware</Select.Option>
              <Select.Option value="Software">Software</Select.Option>
             <Select.Option value="Others">Others</Select.Option>
            </Select>
          </Form.Item>

          {/* ระดับความสำคัญ */}
          <Form.Item
            name="priority"
            label={<span className="font-semibold text-gray-700">Priority</span>}
            rules={[{ required: true }]}
          >
            <Select className="w-full" popupClassName="rounded-lg">
              <Select.Option value="Low">Low</Select.Option>
              <Select.Option value="Medium">Medium</Select.Option>
              <Select.Option value="High">High</Select.Option>
            </Select>
          </Form.Item>
        </div>

         {/* เลือก User ที่ต้องการ Ticket */}
          <Form.Item
            name="user"
            label={<span className="font-semibold text-gray-700">User</span>}
            rules={[{ required: true }]}
          >
            <Select className="w-full" popupClassName="rounded-lg">
            {users.map((user) => (
              <Select.Option key={user.id} value={user.user}>
                {user.user}
              </Select.Option>
            ))}
            </Select>
          </Form.Item>

        {/* รายละเอียดปัญหา */}
        <Form.Item
          name="description"
          label={<span className="font-semibold text-gray-700">Description</span>}
          rules={[{ required: true, message: 'Please enter the description!' }]}
        >
          <TextArea
            placeholder="Explain the issue in detail..."
            autoSize={{ minRows: 4, maxRows: 8 }}
            className="rounded-lg"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default NewTicketModal;
