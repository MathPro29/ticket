import React from 'react';
import { Modal, Form, Input, Select, Divider, Upload, Button } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store';
import { categoryService } from '@/services';
import SelectUsers from './SelectUsers';
import { UploadOutlined, LinkOutlined } from '@ant-design/icons';

const { TextArea } = Input;

export interface NewTicketValues {
  title: string;
  description: string;
  categoryId: number;
  priorityId: number;
  userId?: number;
  file?: any;
  link?: string;
}

interface NewTicketModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (values: any) => void;
}

const NewTicketModal: React.FC<NewTicketModalProps> = ({ open, onClose, onCreate }) => {
  const [form] = Form.useForm();
  const roles = useAuthStore((state) => state.roles);
  const currentUser = useAuthStore((state) => state.currentUser);
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  // Fetch categories from backend
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.list(),
    enabled: open,
  });


  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        const formData = new FormData();
        formData.append('title', values.title.trim());
        formData.append('description', values.description.trim());
        formData.append('categoryId', String(values.categoryId));
        formData.append('priorityId', String(values.priorityId));
        formData.append('statusId', '1'); // Default to Open
        
        const targetUserId = isAdmin ? Number(values.userId) : (currentUser?.id ? Number(currentUser.id) : 0);
        formData.append('userId', String(targetUserId));

        if (values.file && values.file.fileList && values.file.fileList.length > 0) {
          values.file.fileList.forEach((fileItem: any) => {
            const fileObj = fileItem.originFileObj;
            if (fileObj) {
              formData.append('file', fileObj);
            }
          });
        }
        
        if (values.link && values.link.trim() !== '') {
          formData.append('link', values.link.trim());
        }

        onCreate(formData);
        form.resetFields();
      })
      .catch((info) => {
        console.log('Validate Failed:', info);
      });
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={<span className="text-lg font-bold text-slate-850">Create New Ticket</span>}
      centered
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="Create Ticket"
      cancelText="Cancel"
      okButtonProps={{ className: 'bg-indigo-600 hover:bg-indigo-700 border-0 rounded-lg h-9 font-medium' }}
      cancelButtonProps={{ className: 'rounded-lg h-9 border-slate-200 text-slate-600 hover:text-indigo-600' }}
    >
      <Divider className="my-3 border-slate-100" />

      <Form
        form={form}
        layout="vertical"
        name="new_ticket_form"
        initialValues={{ priorityId: 1, categoryId: 1 }}
      >
        {/* หัวข้อปัญหา */}
        <Form.Item
          name="title"
          label={<span className="font-semibold text-slate-700">Subject</span>}
          rules={[{ required: true, message: 'Please enter the ticket subject!' }]}
        >
          <Input placeholder="Describe the issue shortly..." className="rounded-lg border-slate-200" />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          {/* หมวดหมู่ */}
          <Form.Item
            name="categoryId"
            label={<span className="font-semibold text-slate-700">Category</span>}
            rules={[{ required: true }]}
          >
            <Select className="w-full" popupClassName="rounded-lg">
              {categories.map((c: any) => (
                <Select.Option key={c.id} value={c.id}>
                  {c.categoryName}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          {/* ระดับความสำคัญ */}
          <Form.Item
            name="priorityId"
            label={<span className="font-semibold text-slate-700">Priority</span>}
            rules={[{ required: true }]}
          >
            <Select className="w-full" popupClassName="rounded-lg">
              <Select.Option value={1}>Low</Select.Option>
              <Select.Option value={2}>Medium</Select.Option>
              <Select.Option value={3}>High</Select.Option>
            </Select>
          </Form.Item>
        </div>

        {/* เลือก User ที่ต้องการ Ticket */}
        {isAdmin && (
          <Form.Item
            name="userId"
            label={<span className="font-semibold text-slate-700">Assign to User</span>}
            rules={[{ required: true, message: 'Please select a user!' }]}
          >
            <SelectUsers />
          </Form.Item>
        )}

        {/* รายละเอียดปัญหา */}
        <Form.Item
          name="description"
          label={<span className="font-semibold text-slate-700">Description</span>}
          rules={[{ required: true, message: 'Please enter the description!' }]}
        >
          <TextArea
            placeholder="Explain the issue in detail..."
            autoSize={{ minRows: 4, maxRows: 8 }}
            className="rounded-lg border-slate-200"
          />
        </Form.Item>

        <Divider className="my-4 border-slate-100" />

        {/* อัปโหลดไฟล์ */}
        <Form.Item
          name="file"
          label={<span className="font-semibold text-slate-700">Attach File (Image/PDF up to 10MB, others up to 5MB)</span>}
        >
          <Upload
            beforeUpload={() => false}
            multiple
            listType="picture"
            className="w-full"
          >
            <Button icon={<UploadOutlined />} className="w-full rounded-lg border-dashed border-slate-350 hover:border-indigo-500 hover:text-indigo-600">
              Select File to Upload
            </Button>
          </Upload>
        </Form.Item>

        {/* ลิงก์ Google Drive (ถ้าเป็นวิดีโอ) */}
        <Form.Item
          name="link"
          label={<span className="font-semibold text-slate-700">Google Drive Video Link (Optional)</span>}
          rules={[
            {
              pattern: /drive\.google\.com/,
              message: 'Must be a valid Google Drive link containing drive.google.com',
            },
          ]}
        >
          <Input
            prefix={<LinkOutlined className="text-slate-400" />}
            placeholder="https://drive.google.com/..."
            className="rounded-lg border-slate-200"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default NewTicketModal;
