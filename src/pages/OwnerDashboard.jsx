import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Loader2, Search, Crown, GraduationCap, UserCheck } from "lucide-react";
import { toast } from "sonner";

export default function OwnerDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState("");

  const queryClient = useQueryClient();

  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
    initialData: [],
    enabled: !!currentUser,
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, roleType }) => {
      // Note: This requires admin privileges to update other users
      // Base44 allows admins to update user records
      await base44.entities.User.update(userId, { role_type: roleType });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success("User role updated successfully!");
      setSelectedUser(null);
      setNewRole("");
    },
    onError: () => {
      toast.error("Failed to update user role");
    }
  });

  const theme = currentUser?.theme || 'dark';
  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];
  const accent = currentUser?.accent_color || '#ef4444';

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  // CRITICAL: Owner access check - replace with your actual email
  const OWNER_EMAIL = "elias.l.calderoni@gmail.com"; // UPDATE THIS WITH YOUR EMAIL
  if (!currentUser || currentUser.email !== OWNER_EMAIL) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
        <Card className="border shadow-xl max-w-md w-full" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardContent className="p-12 text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2" style={{ color: style.text }}>Access Denied</h2>
            <p style={{ color: style.textSecondary }}>
              This page is restricted to the application owner only.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredUsers = allUsers.filter(user => 
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleIcon = (roleType) => {
    switch(roleType) {
      case 'owner': return <Crown className="w-4 h-4" />;
      case 'principal': return <Shield className="w-4 h-4" />;
      case 'teacher': return <GraduationCap className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  const getRoleBadgeColor = (roleType) => {
    switch(roleType) {
      case 'owner': return '#9333ea';
      case 'principal': return '#3b82f6';
      case 'teacher': return '#10b981';
      default: return '#6b7280';
    }
  };

  const handlePromoteUser = () => {
    if (!selectedUser || !newRole) {
      toast.error("Please select a user and role");
      return;
    }

    updateUserRoleMutation.mutate({
      userId: selectedUser.id,
      roleType: newRole
    });
  };

  const userStats = {
    total: allUsers.length,
    students: allUsers.filter(u => u.role_type === 'student' || !u.role_type).length,
    teachers: allUsers.filter(u => u.role_type === 'teacher').length,
    principals: allUsers.filter(u => u.role_type === 'principal').length,
  };

  return (
    <div className="min-h-screen p-6 md:p-8" style={{ backgroundColor: style.bg }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Crown className="w-8 h-8" style={{ color: accent }} />
            <h1 className="text-3xl font-bold" style={{ color: style.text }}>Owner Dashboard</h1>
          </div>
          <p style={{ color: style.textSecondary }}>Manage user roles and system access</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Total Users</p>
                  <p className="text-3xl font-bold mt-1" style={{ color: style.text }}>{userStats.total}</p>
                </div>
                <Users className="w-10 h-10" style={{ color: accent, opacity: 0.5 }} />
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Principals</p>
                  <p className="text-3xl font-bold mt-1 text-blue-500">{userStats.principals}</p>
                </div>
                <Shield className="w-10 h-10 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Teachers</p>
                  <p className="text-3xl font-bold mt-1 text-green-500">{userStats.teachers}</p>
                </div>
                <GraduationCap className="w-10 h-10 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Students</p>
                  <p className="text-3xl font-bold mt-1" style={{ color: style.text }}>{userStats.students}</p>
                </div>
                <Users className="w-10 h-10" style={{ color: style.textSecondary, opacity: 0.5 }} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* User List */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader>
              <CardTitle style={{ color: style.text }}>All Users</CardTitle>
              <div className="mt-4 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: style.textSecondary }} />
                <Input
                  placeholder="Search by email or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredUsers.map(user => (
                  <button
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      selectedUser?.id === user.id ? 'ring-2' : ''
                    }`}
                    style={{
                      borderColor: selectedUser?.id === user.id ? accent : style.border,
                      backgroundColor: theme === 'light' ? '#f9fafb' : style.bg,
                      ringColor: accent
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate" style={{ color: style.text }}>
                          {user.full_name || 'Unnamed User'}
                        </p>
                        <p className="text-sm truncate" style={{ color: style.textSecondary }}>
                          {user.email}
                        </p>
                      </div>
                      <Badge 
                        className="flex items-center gap-1 shrink-0"
                        style={{ 
                          backgroundColor: getRoleBadgeColor(user.role_type || 'student'),
                          color: '#ffffff'
                        }}
                      >
                        {getRoleIcon(user.role_type || 'student')}
                        {user.role_type || 'student'}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Role Management */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader>
              <CardTitle style={{ color: style.text }}>Manage User Role</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedUser ? (
                <div className="py-12 text-center">
                  <UserCheck className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
                  <p className="text-lg mb-2" style={{ color: style.text }}>No user selected</p>
                  <p style={{ color: style.textSecondary }}>
                    Select a user from the list to manage their role
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                    <p className="text-sm font-medium mb-1" style={{ color: style.textSecondary }}>Selected User</p>
                    <p className="font-semibold text-lg" style={{ color: style.text }}>
                      {selectedUser.full_name || 'Unnamed User'}
                    </p>
                    <p className="text-sm" style={{ color: style.textSecondary }}>{selectedUser.email}</p>
                    <div className="mt-3">
                      <Badge 
                        className="flex items-center gap-1 w-fit"
                        style={{ 
                          backgroundColor: getRoleBadgeColor(selectedUser.role_type || 'student'),
                          color: '#ffffff'
                        }}
                      >
                        {getRoleIcon(selectedUser.role_type || 'student')}
                        Current: {selectedUser.role_type || 'student'}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="new-role" style={{ color: style.text }}>
                      Change Role To:
                    </Label>
                    <Select value={newRole} onValueChange={setNewRole}>
                      <SelectTrigger 
                        id="new-role"
                        style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                      >
                        <SelectValue placeholder="Select new role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="teacher">Teacher</SelectItem>
                        <SelectItem value="principal">Principal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                    <p className="text-sm text-amber-900">
                      <strong>Warning:</strong> Changing a user's role will immediately update their access permissions.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedUser(null);
                        setNewRole("");
                      }}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handlePromoteUser}
                      disabled={!newRole || updateUserRoleMutation.isPending}
                      className="flex-1"
                      style={{ backgroundColor: accent, color: getContrastColor(accent) }}
                    >
                      {updateUserRoleMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4 mr-2" />
                          Update Role
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}