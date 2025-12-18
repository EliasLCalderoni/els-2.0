import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Shield, Users, Loader2, Search, Crown, GraduationCap, UserCheck, Building2, Plus } from "lucide-react";
import { toast } from "sonner";
import { getTranslation } from "@/components/utils/translations";
import { getTheme } from "@/components/utils/theme";
import WelcomeBgManager from "@/components/owner/WelcomeBgManager";

export default function OwnerDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState("");
  const [showSchoolDialog, setShowSchoolDialog] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState("");
  const [newSchoolAddress, setNewSchoolAddress] = useState("");
  const [selectedSchoolId, setSelectedSchoolId] = useState("");
  const [userTypeFilter, setUserTypeFilter] = useState("all");
  const [schoolFilter, setSchoolFilter] = useState("all");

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

  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list(),
    initialData: [],
    enabled: !!currentUser,
  });

  const createSchoolMutation = useMutation({
    mutationFn: async (schoolData) => {
      return await base44.entities.School.create(schoolData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
      toast.success(t('schoolCreated'));
      setNewSchoolName("");
      setNewSchoolAddress("");
      setShowSchoolDialog(false);
    },
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, roleType, schoolId }) => {
      const updateData = { role_type: roleType };
      if (schoolId) {
        const school = schools.find(s => s.id === schoolId);
        updateData.school_id = schoolId;
        updateData.school_name = school?.name;
      }
      await base44.entities.User.update(userId, updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success(t('roleUpdated'));
      setSelectedUser(null);
      setNewRole("");
      setSelectedSchoolId("");
    },
    onError: () => {
      toast.error(t('operationFailed'));
    }
  });

  const theme = currentUser?.theme || 'dark';
  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
    cardHover: themeTokens.bgCardHover
  };
  const accent = currentUser?.accent_color || '#ef4444';
  const lang = currentUser?.language || 'en';
  const t = (key) => getTranslation(lang, key);

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  // HARD GATE: Wait for auth to complete
  if (userLoading || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  const OWNER_EMAIL = "elias.l.calderoni@gmail.com";
  if (!currentUser || currentUser.email !== OWNER_EMAIL) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
        <Card className="border shadow-xl max-w-md w-full" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardContent className="p-12 text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2" style={{ color: style.text }}>{t('accessDenied')}</h2>
            <p style={{ color: style.textSecondary }}>
              {t('ownerOnly')}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredUsers = allUsers.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = userTypeFilter === "all" || 
      (userTypeFilter === "student" && (!user.role_type || user.role_type === "student")) ||
      (userTypeFilter === "teacher" && user.role_type === "teacher") ||
      (userTypeFilter === "principal" && user.role_type === "principal");
    
    const matchesSchool = schoolFilter === "all" || user.school_id === schoolFilter;
    
    return matchesSearch && matchesType && matchesSchool;
  });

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
      toast.error(t('fillAllFields'));
      return;
    }

    if ((newRole === 'principal' || newRole === 'teacher') && !selectedSchoolId) {
      toast.error(t('fillAllFields'));
      return;
    }

    updateUserRoleMutation.mutate({
      userId: selectedUser.id,
      roleType: newRole,
      schoolId: selectedSchoolId
    });
  };

  const handleCreateSchool = () => {
    if (!newSchoolName) {
      toast.error(t('fillAllFields'));
      return;
    }

    createSchoolMutation.mutate({
      name: newSchoolName,
      address: newSchoolAddress,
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
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Crown className="w-8 h-8" style={{ color: accent }} />
              <h1 className="text-3xl font-bold" style={{ color: style.text }}>{t('ownerDashboard')}</h1>
            </div>
            <Button
              onClick={() => setShowSchoolDialog(true)}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              <Plus className="w-4 h-4 mr-2" />
              {t('newSchool')}
            </Button>
          </div>
          <p style={{ color: style.textSecondary }}>{t('manageUserRoles')}</p>
        </div>

        {/* Schools List */}
        <Card className="border shadow-xl mb-8" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ color: style.text }}>
              <Building2 className="w-5 h-5" />
              {t('schools')} ({schools.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {schools.length === 0 ? (
              <div className="py-12 text-center">
                <Building2 className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
                <p style={{ color: style.text }}>{t('noSchoolsYet')}</p>
                <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
                  {t('createSchoolToOrganize')}
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {schools.map(school => {
                  const schoolUsers = allUsers.filter(u => u.school_id === school.id);
                  const schoolTeachers = schoolUsers.filter(u => u.role_type === 'teacher').length;
                  const schoolStudents = schoolUsers.filter(u => u.role_type === 'student' || !u.role_type).length;
                  
                  return (
                    <div
                      key={school.id}
                      className="p-4 rounded-lg border"
                      style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: accent + '20' }}>
                          <Building2 className="w-5 h-5" style={{ color: accent }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate" style={{ color: style.text }}>{school.name}</h3>
                          {school.address && (
                            <p className="text-xs truncate" style={{ color: style.textSecondary }}>{school.address}</p>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="text-center p-2 rounded" style={{ backgroundColor: theme === 'light' ? '#ffffff' : '#00000040' }}>
                          <p className="font-bold text-green-500">{schoolTeachers}</p>
                          <p className="text-xs" style={{ color: style.textSecondary }}>{t('teachers')}</p>
                        </div>
                        <div className="text-center p-2 rounded" style={{ backgroundColor: theme === 'light' ? '#ffffff' : '#00000040' }}>
                          <p className="font-bold" style={{ color: style.text }}>{schoolStudents}</p>
                          <p className="text-xs" style={{ color: style.textSecondary }}>{t('students')}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Welcome Page Background Manager (Owner Only) */}
        <div className="mb-8">
          <WelcomeBgManager theme={theme} style={style} accent={accent} getContrastColor={getContrastColor} />
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('totalUsers')}</p>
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
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('principals')}</p>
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
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('teachers')}</p>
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
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('students')}</p>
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
              <CardTitle style={{ color: style.text }}>{t('allUsers')}</CardTitle>
              <div className="mt-4 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: style.textSecondary }} />
                  <Input
                    placeholder={t('searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Select value={userTypeFilter} onValueChange={setUserTypeFilter}>
                    <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                      <SelectValue placeholder="User Type" />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                      <SelectItem value="all">{t('allUsers')}</SelectItem>
                      <SelectItem value="student">{t('students')}</SelectItem>
                      <SelectItem value="teacher">{t('teachers')}</SelectItem>
                      <SelectItem value="principal">{t('principals')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={schoolFilter} onValueChange={setSchoolFilter}>
                    <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                      <SelectValue placeholder={t('schools')} />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                      <SelectItem value="all">{t('schools')}</SelectItem>
                      {schools.map(school => (
                        <SelectItem key={school.id} value={school.id}>{school.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate" style={{ color: style.text }}>
                          {user.full_name || t('unnamedUser')}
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
                        {user.role_type === 'teacher' ? t('teacher') : user.role_type === 'principal' ? t('principal') : t('student')}
                      </Badge>
                    </div>
                    {user.school_name && (
                      <div className="flex items-center gap-1 text-xs" style={{ color: style.textSecondary }}>
                        <Building2 className="w-3 h-3" />
                        {user.school_name}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Role Management */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader>
              <CardTitle style={{ color: style.text }}>{t('manageUserRole')}</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedUser ? (
                <div className="py-12 text-center">
                  <UserCheck className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
                  <p className="text-lg mb-2" style={{ color: style.text }}>{t('noUserSelected')}</p>
                  <p style={{ color: style.textSecondary }}>
                    {t('selectUserToManage')}
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                    <p className="text-sm font-medium mb-1" style={{ color: style.textSecondary }}>{t('selectedUser')}</p>
                    <p className="font-semibold text-lg" style={{ color: style.text }}>
                      {selectedUser.full_name || t('unnamedUser')}
                    </p>
                    <p className="text-sm" style={{ color: style.textSecondary }}>{selectedUser.email}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge 
                        className="flex items-center gap-1"
                        style={{ 
                          backgroundColor: getRoleBadgeColor(selectedUser.role_type || 'student'),
                          color: '#ffffff'
                        }}
                      >
                        {getRoleIcon(selectedUser.role_type || 'student')}
                        {selectedUser.role_type === 'teacher' ? t('teacher') : selectedUser.role_type === 'principal' ? t('principal') : t('student')}
                      </Badge>
                      {selectedUser.school_name && (
                        <Badge 
                          className="flex items-center gap-1"
                          style={{ 
                            backgroundColor: accent,
                            color: getContrastColor(accent)
                          }}
                        >
                          <Building2 className="w-3 h-3" />
                          {selectedUser.school_name}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="new-role" style={{ color: style.text }}>
                      {t('changeRole')}:
                    </Label>
                    <Select value={newRole} onValueChange={setNewRole}>
                      <SelectTrigger 
                        id="new-role"
                        style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                      >
                        <SelectValue placeholder={t('selectNewRole')} />
                      </SelectTrigger>
                      <SelectContent style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                        <SelectItem value="student">{t('student')}</SelectItem>
                        <SelectItem value="teacher">{t('teacher')}</SelectItem>
                        <SelectItem value="principal">{t('principal')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {(newRole === 'principal' || newRole === 'teacher') && (
                    <div className="space-y-3">
                      <Label htmlFor="school-select" style={{ color: style.text }}>
                        {t('assignSchool')}:
                      </Label>
                      <Select value={selectedSchoolId} onValueChange={setSelectedSchoolId}>
                        <SelectTrigger 
                          id="school-select"
                          style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                        >
                          <SelectValue placeholder={t('selectSchool')} />
                        </SelectTrigger>
                        <SelectContent style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                          {schools.map(school => (
                            <SelectItem key={school.id} value={school.id}>
                              {school.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                    <p className="text-sm text-amber-900">
                      <strong>{t('warning')}:</strong> {t('changingRoleWarning')}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedUser(null);
                        setNewRole("");
                        setSelectedSchoolId("");
                      }}
                      className="flex-1"
                    >
                      {t('cancel')}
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
                          {t('updating')}
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4 mr-2" />
                          {t('updateRole')}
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

      {/* Create School Dialog */}
      <Dialog open={showSchoolDialog} onOpenChange={setShowSchoolDialog}>
        <DialogContent style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: style.text }}>{t('createSchool')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="school-name" style={{ color: style.text }}>{t('schoolName')} *</Label>
              <Input
                id="school-name"
                value={newSchoolName}
                onChange={(e) => setNewSchoolName(e.target.value)}
                placeholder={t('schoolName')}
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="school-address" style={{ color: style.text }}>{t('schoolAddress')}</Label>
              <Input
                id="school-address"
                value={newSchoolAddress}
                onChange={(e) => setNewSchoolAddress(e.target.value)}
                placeholder={t('schoolAddress')}
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSchoolDialog(false);
                  setNewSchoolName("");
                  setNewSchoolAddress("");
                }}
                className="flex-1"
              >
                {t('cancel')}
              </Button>
              <Button
                onClick={handleCreateSchool}
                disabled={!newSchoolName || createSchoolMutation.isPending}
                className="flex-1"
                style={{ backgroundColor: accent, color: getContrastColor(accent) }}
              >
                {createSchoolMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t('saving')}
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    {t('createSchool')}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}