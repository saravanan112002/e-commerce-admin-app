import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchUsers, toggleUserStatus, setSelectedUser } from '@/redux/slices/userAdminSlice';
import { User } from '@/api/adminApi';
import DataTable from '@/components/tables/DataTable';
import UserDetailsModal from './UserDetailsModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Eye, UserX, UserCheck, Shield, Calendar } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const UsersPage = () => {
  const dispatch = useAppDispatch();
  const { users, isLoading, currentPage, totalPages } = useAppSelector((state) => state.users);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchUsers(1));
  }, [dispatch]);

  const handleToggleStatus = async (user: User) => {
    await dispatch(toggleUserStatus(user.id));
    toast({ title: user.isBlocked ? 'User unblocked' : 'User blocked' });
  };

  const handleViewDetails = (user: User) => {
    dispatch(setSelectedUser(user));
    setModalOpen(true);
  };

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (user: User) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/10 text-primary text-sm">
              {user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      header: 'Role',
      render: (user: User) => (
        <Badge variant="outline" className="flex items-center gap-1 w-fit">
          <Shield className="h-3 w-3" />
          {user.role || 'USER'}
        </Badge>
      )
    },
    {
      key: 'createdAt',
      header: 'Registered',
      render: (user: User) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {new Date(user.createdAt).toLocaleDateString()}
        </div>
      )
    },
    { key: 'totalOrders', header: 'Orders' },
    { key: 'totalSpent', header: 'Total Spent', render: (user: User) => `$${user.totalSpent.toFixed(2)}` },
    {
      key: 'isBlocked',
      header: 'Status',
      render: (user: User) => (
        <Badge variant={user.isBlocked ? 'destructive' : 'default'}>
          {user.isBlocked ? 'Blocked' : 'Active'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (user: User) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => handleViewDetails(user)} title="View Details">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => handleToggleStatus(user)} title={user.isBlocked ? 'Unblock User' : 'Block User'}>
            {user.isBlocked ? <UserCheck className="h-4 w-4 text-green-500" /> : <UserX className="h-4 w-4 text-destructive" />}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Users</h1>
        <p className="text-muted-foreground">Manage customer accounts</p>
      </div>

      <DataTable
        data={users}
        columns={columns}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => dispatch(fetchUsers(page))}
        isLoading={isLoading}
      />

      <UserDetailsModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};

export default UsersPage;
