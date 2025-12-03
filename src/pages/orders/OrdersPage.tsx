import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchOrders, updateOrderStatus, setSelectedOrder } from '@/redux/slices/orderAdminSlice';
import { Order } from '@/api/adminApi';
import DataTable from '@/components/tables/DataTable';
import OrderDetailsModal from './OrderDetailsModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  processing: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  shipped: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  delivered: 'bg-green-500/10 text-green-500 border-green-500/20',
};

const OrdersPage = () => {
  const dispatch = useAppDispatch();
  const { orders, isLoading, currentPage, totalPages } = useAppSelector((state) => state.orders);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchOrders(1));
  }, [dispatch]);

  const handleStatusChange = async (id: string, status: Order['status']) => {
    await dispatch(updateOrderStatus({ id, status }));
    toast({ title: `Order status updated to ${status}` });
  };

  const handleViewDetails = (order: Order) => {
    dispatch(setSelectedOrder(order));
    setModalOpen(true);
  };

  const columns = [
    { key: 'id', header: 'Order ID', render: (order: Order) => <span className="font-mono text-sm">{order.id}</span> },
    { key: 'userName', header: 'Customer' },
    { key: 'total', header: 'Total', render: (order: Order) => `$${order.total}` },
    {
      key: 'status',
      header: 'Status',
      render: (order: Order) => (
        <Select value={order.status} onValueChange={(value) => handleStatusChange(order.id, value as Order['status'])}>
          <SelectTrigger className="w-32">
            <Badge className={statusColors[order.status]}>{order.status}</Badge>
          </SelectTrigger>
          <SelectContent>
            {['pending', 'processing', 'shipped', 'delivered'].map((status) => (
              <SelectItem key={status} value={status}>{status}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (order: Order) => new Date(order.createdAt).toLocaleDateString(),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (order: Order) => (
        <Button variant="ghost" size="icon" onClick={() => handleViewDetails(order)}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Orders</h1>
        <p className="text-muted-foreground">Manage customer orders</p>
      </div>

      <DataTable
        data={orders}
        columns={columns}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => dispatch(fetchOrders(page))}
        isLoading={isLoading}
      />

      <OrderDetailsModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};

export default OrdersPage;
