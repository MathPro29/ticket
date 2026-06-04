
import { Divider, Input, Modal } from 'antd';
import { useState } from 'react';
import { toast } from 'react-toastify';

const { TextArea } = Input;

interface CloseTicketModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

const CloseTicketModal = ({ open, onClose, onConfirm }: CloseTicketModalProps) => {
  const [value, setValue] = useState('');

  const handleOk = () => {
    // if not provide reason show error and disable ok button
    if (!value) {
      toast.error("Please provide a reason for closing the ticket.");
      return;
    }
    onConfirm(value);
    setValue('');
  };

  const handleCancel = () => {
    onClose();
    setValue('');
  };

  return (
     <Modal
        title="Close Ticket"
        centered
        open={open}
        onOk={handleOk}
        onCancel={handleCancel}
        okText="Close"
        cancelText="Cancel"
        okType="primary"
        okButtonProps={{ danger: true, disabled: !value }}
      >
        <div>
          Please provide the reason for closing the ticket.
        </div>
        <Divider/>
        <div className='flex flex-col gap-2'>
         <div className="font-semibold text-gray-700">Close Reason</div>
         <div>
            <TextArea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Specify the reason why you are closing this ticket..."
              autoSize={{ minRows: 3, maxRows: 5 }}
              className="rounded-lg"
            />
         </div>
        </div>
      </Modal>
  );
}

export default CloseTicketModal;