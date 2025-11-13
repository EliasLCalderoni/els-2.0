import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Shield, Plus, School as SchoolIcon, Trash2, Users, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function SuperAdminPanel() {
  const [showCreateSchool, setShowCreateSchool] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [schoolAddress, setSchoolAddress] = useState("");
  const [grades, setGrades] = useState("5,6,7,8,9,10,11,12");
  const [adminEmails, setAdminEmails] = useState("");
  const [sectionsConfig, setSectionsConfig] = useState("5:A,B\n6:A,B\n7:A,B\n8:A,B\n9:A,B\n10:A,B\n11:A,B\n12:A,B");
  
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list('-created_date'),
    enabled: !!user && user.role_type === 'super_admin',
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
    enabled: !!user && user.role_type === 'super_admin',
  });

  const createSchoolMutation = useMutation({
    mutationFn: async () => {
      const gradesArray = grades.split(',').map(g => g.trim());
      const adminEmailsArray = adminEmails.split(',').map(e => e.trim());
      
      const sectionsPerGrade = {};
      sectionsConfig.split('\n').forEach(line => {
        const [grade, sections] = line.split(':');
        if (grade && sections) {
          sectionsPerGrade[grade.trim()] = sections.split(',').map(s => s.trim());
        }
      });

      await base44.entities.School.create({
        name: schoolName,
        address: schoolAddress,
        grades: gradesArray,
        sections_per_grade: sectionsPerGrade,
        admin_emails: adminEmailsArray,
        school_year_start: 'September',
        is_active: true
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
      toast.success("School created successfully!");
      handleCloseModal();
    },
    onError: () => {
      toast.error("Failed to create school");
    }
  });

  const deleteSchoolMutation = useMutation({
    mutationFn: (schoolId) => base44.entities.School.delete(schoolId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
      toast.success("School deleted");
    }
  });

  const handleCloseModal = () => {
    setShowCreateSchool(false);
    setSchoolName("");
    setSchoolAddress("");
    setGrades("5,6,7,8,9,10,11,12");
    setAdminEmails("");
    setSectionsConfig("5:A,B\n6:A,B\n7:A,B\n8:A,B\n9:A,B\n10:A,B\n11:A,B\n12:A,B");
  };

  const handleCreateSchool = () => {
    if (!schoolName || !adminEmails) {
      toast.error("Please fill in school name and admin emails");
      return;
    }
    createSchoolMutation.mutate();
  };

  // Super Admin check
  if (!user || user.email !== 'elias.l.calderoni@gmail.com') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-12 text-center">
            <Shield className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Access Restricted</h2>
            <p className="text-zinc-400">This area is restricted to Super Admin only.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-8 bg-zinc-950">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Shield className="w-8 h-8 text-red-500" />
              Super Admin Panel
            </h1>
            <p className="text-zinc-400">System-wide management and configuration</p>
          </div>
          <Button
            onClick={() => setShowCreateSchool(true)}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add School
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-zinc-800 bg-zinc-900">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <SchoolIcon className="w-5 h-5 text-blue-400" />
                <p className="text-sm text-zinc-400">Total Schools</p>
              </div>
              <p className="text-3xl font-bold text-white">{schools.length}</p>
            </CardContent>
          </Card>

          <Card className="border-zinc-800 bg-zinc-900">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-5 h-5 text-green-400" />
                <p className="text-sm text-zinc-400">Total Users</p>
              </div>
              <p className="text-3xl font-bold text-white">{allUsers.length}</p>
            </CardContent>
          </Card>

          <Card className="border-zinc-800 bg-zinc-900">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-5 h-5 text-purple-400" />
                <p className="text-sm text-zinc-400">Active Schools</p>
              </div>
              <p className="text-3xl font-bold text-white">
                {schools.filter(s => s.is_active).length}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader>
            <CardTitle className="text-white">Registered Schools</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {schools.map((school) => (
                <div
                  key={school.id}
                  className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/50 flex items-center justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-blue-900 flex items-center justify-center">
                      <SchoolIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white mb-1">{school.name}</h3>
                      <p className="text-sm text-zinc-400 mb-2">{school.address}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-300">
                          Grades: {school.grades?.join(', ')}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-300">
                          Admins: {school.admin_emails?.length || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      if (confirm(`Delete ${school.name}? This action cannot be undone.`)) {
                        deleteSchoolMutation.mutate(school.id);
                      }
                    }}
                    variant="ghost"
                    size="icon"
                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showCreateSchool} onOpenChange={setShowCreateSchool}>
        <DialogContent className="max-w-2xl bg-zinc-900 border-zinc-800 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white text-xl">Add New School</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white">School Name *</Label>
              <Input
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="e.g., Heidelberg International School"
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">Address</Label>
              <Input
                value={schoolAddress}
                onChange={(e) => setSchoolAddress(e.target.value)}
                placeholder="School address"
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">Grades (comma-separated)</Label>
              <Input
                value={grades}
                onChange={(e) => setGrades(e.target.value)}
                placeholder="5,6,7,8,9,10,11,12"
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">Sections per Grade (one per line)</Label>
              <Textarea
                value={sectionsConfig}
                onChange={(e) => setSectionsConfig(e.target.value)}
                placeholder="5:A,B&#10;6:A,B,C&#10;7:A,B"
                className="bg-zinc-800 border-zinc-700 text-white h-32 font-mono text-sm"
              />
              <p className="text-xs text-zinc-500">Format: grade:sections (e.g., "5:A,B")</p>
            </div>

            <div className="space-y-2">
              <Label className="text-white">Admin Emails * (comma-separated)</Label>
              <Textarea
                value={adminEmails}
                onChange={(e) => setAdminEmails(e.target.value)}
                placeholder="admin1@school.com, admin2@school.com"
                className="bg-zinc-800 border-zinc-700 text-white h-20"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={handleCloseModal}
                className="flex-1 border-zinc-700 text-white"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateSchool}
                disabled={createSchoolMutation.isPending}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                {createSchoolMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create School'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}