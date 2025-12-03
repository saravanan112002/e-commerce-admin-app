import { useAppSelector } from '@/redux/hooks';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface OrderDetailsModalProps {
  open: boolean;
  onClose: () => void;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  processing: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  shipped: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  delivered: 'bg-green-500/10 text-green-500 border-green-500/20',
};

const OrderDetailsModal = ({ open, onClose }: OrderDetailsModalProps) => {
  const { selectedOrder } = useAppSelector((state) => state.orders);

  if (!selectedOrder) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Order Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm text-muted-foreground">{selectedOrder.id}</span>
            <Badge className={statusColors[selectedOrder.status]}>{selectedOrder.status}</Badge>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Customer</p>
              <p className="font-medium">{selectedOrder.userName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Date</p>
              <p className="font-medium">{new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="col-span-2">
              <p className="text-muted-foreground">Shipping Address</p>
              <p className="font-medium">{selectedOrder.shippingAddress}</p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="mb-2 font-medium">Products</p>
            <div className="space-y-2">
              {selectedOrder.products.map((product, index) => (
                <div key={index} className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">Qty: {product.quantity}</p>
                  </div>
                  <p className="font-medium">${product.price * product.quantity}</p>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between text-lg font-bold">
            <span>Total</span>
            <span>${selectedOrder.total}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailsModal;
