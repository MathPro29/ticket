import { Table } from 'antd'

const sample_data = [
    { "ticketId": "CS-0001", "title": "Ticket 1", "customer": "Customer 1", "category": "Category 1", "priority": "High", "status": "Open", "createdAt": "2022-01-01" },
    { "ticketId": "CS-0002", "title": "Ticket 2", "customer": "Customer 2", "category": "Category 2", "priority": "Medium", "status": "In Progress", "createdAt": "2022-01-02" },
    { "ticketId": "CS-0003", "title": "Ticket 3", "customer": "Customer 3", "category": "Category 3", "priority": "Low", "status": "Closed", "createdAt": "2022-01-03" },
]

const RecentTickets = () => {
    return (
        <div className='border rounded-lg bg-white shadow-sm'>
            <div className='flex items-center justify-between p-4 border-b'>
                <h3 className='text-lg font-bold text-gray-800'>Recent Tickets</h3>
            </div>
            <div className='p-4'>
                <Table dataSource={sample_data}>
                    {/* Pointer on card only */}
                    <div className='cursor-pointer hover:bg-gray-50'>
                    <Table.Column title="Ticket ID" dataIndex="ticketId" key="ticketId" />
                    <Table.Column title="Title" dataIndex="title" key="title" />
                    <Table.Column title="Customer" dataIndex="customer" key="customer" />
                    <Table.Column title="Category" dataIndex="category" key="category" />
                    <Table.Column title="Priority" dataIndex="priority" key="priority" />
                    <Table.Column title="Status" dataIndex="status" key="status" />
                    <Table.Column title="Created At" dataIndex="createdAt" key="createdAt" />
                    </div>
                </Table>
            </div>
        </div>
    )
}

export default RecentTickets