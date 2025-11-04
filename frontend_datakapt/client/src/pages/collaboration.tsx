import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Users, 
  UserPlus, 
  MessageCircle, 
  CheckCircle, 
  XCircle, 
  Clock,
  Shield,
  Settings,
  Send,
  FileText,
  Edit,
  Trash2,
  Eye,
  AlertCircle,
  Crown,
  Star
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Team {
  id: string;
  name: string;
  description: string;
  teamType: string;
  createdBy: number;
  createdAt: string;
  memberCount: number;
}

interface TeamMember {
  id: string;
  userId: number;
  role: string;
  permissions: string[];
  joinedAt: string;
  status: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface ProjectCollaborator {
  id: string;
  userId: number;
  role: string;
  permissions: string[];
  invitedBy: number;
  invitedAt: string;
  joinedAt: string;
  status: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface Comment {
  id: string;
  userId: number;
  entityType: string;
  entityId: string;
  content: string;
  parentId: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  replies?: Comment[];
}

interface ApprovalWorkflow {
  id: string;
  name: string;
  description: string;
  workflowType: string;
  steps: any[];
  isActive: boolean;
  createdBy: number;
  createdAt: string;
}

interface ApprovalRequest {
  id: string;
  workflowId: string;
  entityType: string;
  entityId: string;
  requestedBy: number;
  currentStep: number;
  status: string;
  requestData: any;
  createdAt: string;
  workflow: ApprovalWorkflow;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export default function CollaborationPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("teams");
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [newTeamDialog, setNewTeamDialog] = useState(false);
  const [inviteUserDialog, setInviteUserDialog] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [selectedEntity, setSelectedEntity] = useState<{type: string; id: string} | null>(null);

  // Fetch teams
  const { data: teams, isLoading: teamsLoading } = useQuery({
    queryKey: ["/api/teams"],
    retry: false,
  });

  // Fetch team members
  const { data: teamMembers, isLoading: membersLoading } = useQuery({
    queryKey: ["/api/team-members", selectedTeam?.id],
    enabled: !!selectedTeam?.id,
    retry: false,
  });

  // Fetch project collaborators
  const { data: collaborators, isLoading: collaboratorsLoading } = useQuery({
    queryKey: ["/api/project-collaborators"],
    retry: false,
  });

  // Fetch comments
  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ["/api/comments", selectedEntity?.type, selectedEntity?.id],
    enabled: !!selectedEntity?.type && !!selectedEntity?.id,
    retry: false,
  });

  // Fetch approval requests
  const { data: approvalRequests, isLoading: approvalsLoading } = useQuery({
    queryKey: ["/api/approval-requests"],
    retry: false,
  });

  // Create team mutation
  const createTeamMutation = useMutation({
    mutationFn: async (teamData: any) => {
      return await apiRequest("/api/teams", {
        method: "POST",
        body: teamData
      });
    },
    onSuccess: () => {
      toast({
        title: "Team Created",
        description: "Team has been created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
      setNewTeamDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Invite user mutation
  const inviteUserMutation = useMutation({
    mutationFn: async (inviteData: any) => {
      return await apiRequest("/api/project-collaborators", {
        method: "POST",
        body: inviteData
      });
    },
    onSuccess: () => {
      toast({
        title: "User Invited",
        description: "User has been invited successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/project-collaborators"] });
      setInviteUserDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (commentData: any) => {
      return await apiRequest("/api/comments", {
        method: "POST",
        body: commentData
      });
    },
    onSuccess: () => {
      toast({
        title: "Comment Added",
        description: "Your comment has been added",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/comments"] });
      setNewComment("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Approve/reject request mutation
  const approvalActionMutation = useMutation({
    mutationFn: async ({ requestId, action, comment }: { requestId: string; action: string; comment?: string }) => {
      return await apiRequest(`/api/approval-requests/${requestId}/action`, {
        method: "POST",
        body: { action, comment }
      });
    },
    onSuccess: () => {
      toast({
        title: "Action Completed",
        description: "Approval action has been processed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/approval-requests"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'manager':
        return 'bg-blue-100 text-blue-800';
      case 'editor':
        return 'bg-green-100 text-green-800';
      case 'reviewer':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Team Collaboration</h1>
          <p className="text-gray-600">Manage teams, collaborate on projects, and track approvals</p>
        </div>
        <Button onClick={() => setNewTeamDialog(true)}>
          <UserPlus className="h-4 w-4 mr-2" />
          Create Team
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="collaborators">Collaborators</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
        </TabsList>

        <TabsContent value="teams" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teamsLoading ? (
              <div className="col-span-full text-center py-8">Loading teams...</div>
            ) : !teams?.length ? (
              <div className="col-span-full text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No teams created yet</p>
                <Button className="mt-4" onClick={() => setNewTeamDialog(true)}>
                  Create First Team
                </Button>
              </div>
            ) : (
              teams?.map((team: Team) => (
                <Card key={team.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedTeam(team)}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{team.name}</CardTitle>
                      <Badge variant="secondary">{team.teamType}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-3">{team.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{team.memberCount || 0} members</span>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(team.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {selectedTeam && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Team Members - {selectedTeam.name}</CardTitle>
                  <Button size="sm" onClick={() => setInviteUserDialog(true)}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Invite User
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {membersLoading ? (
                    <div className="text-center py-4">Loading members...</div>
                  ) : !teamMembers?.length ? (
                    <div className="text-center py-4 text-gray-600">No members yet</div>
                  ) : (
                    teamMembers?.map((member: TeamMember) => (
                      <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback>
                              {member.user.firstName?.[0]}{member.user.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{member.user.firstName} {member.user.lastName}</p>
                            <p className="text-sm text-gray-600">{member.user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleColor(member.role)}>{member.role}</Badge>
                          <Badge variant="outline" className={getStatusColor(member.status)}>{member.status}</Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="collaborators" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Project Collaborators</CardTitle>
                <Button onClick={() => setInviteUserDialog(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite Collaborator
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {collaboratorsLoading ? (
                  <div className="text-center py-4">Loading collaborators...</div>
                ) : !collaborators?.length ? (
                  <div className="text-center py-4 text-gray-600">No collaborators yet</div>
                ) : (
                  collaborators?.map((collaborator: ProjectCollaborator) => (
                    <div key={collaborator.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {collaborator.user.firstName?.[0]}{collaborator.user.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{collaborator.user.firstName} {collaborator.user.lastName}</p>
                          <p className="text-sm text-gray-600">{collaborator.user.email}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {collaborator.permissions.map((permission) => (
                              <Badge key={permission} variant="outline" className="text-xs">
                                {permission}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getRoleColor(collaborator.role)}>{collaborator.role}</Badge>
                        <Badge variant="outline" className={getStatusColor(collaborator.status)}>{collaborator.status}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Comments & Discussions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Select onValueChange={(value) => setSelectedEntity({ type: value.split(':')[0], id: value.split(':')[1] })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select entity to comment on" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="project:1">Project: Clinical Trial ABC</SelectItem>
                      <SelectItem value="protocol:1">Protocol: Main Protocol</SelectItem>
                      <SelectItem value="form:1">Form: Demographics</SelectItem>
                      <SelectItem value="domain:1">Domain: SDTM DM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedEntity && (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Textarea
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        rows={3}
                      />
                      <Button 
                        onClick={() => addCommentMutation.mutate({
                          entityType: selectedEntity.type,
                          entityId: selectedEntity.id,
                          content: newComment
                        })}
                        disabled={!newComment.trim()}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {commentsLoading ? (
                        <div className="text-center py-4">Loading comments...</div>
                      ) : !comments?.length ? (
                        <div className="text-center py-4 text-gray-600">No comments yet</div>
                      ) : (
                        comments?.map((comment: Comment) => (
                          <div key={comment.id} className="border rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <Avatar>
                                <AvatarFallback>
                                  {comment.user.firstName?.[0]}{comment.user.lastName?.[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium">{comment.user.firstName} {comment.user.lastName}</span>
                                  <span className="text-xs text-gray-500">
                                    {new Date(comment.createdAt).toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-sm">{comment.content}</p>
                                {comment.replies && comment.replies.length > 0 && (
                                  <div className="mt-3 pl-4 border-l-2 border-gray-100 space-y-2">
                                    {comment.replies.map((reply) => (
                                      <div key={reply.id} className="text-sm">
                                        <span className="font-medium">{reply.user.firstName} {reply.user.lastName}:</span>
                                        <span className="ml-2">{reply.content}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approvals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approval Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {approvalsLoading ? (
                  <div className="text-center py-4">Loading approvals...</div>
                ) : !approvalRequests?.length ? (
                  <div className="text-center py-4 text-gray-600">No pending approvals</div>
                ) : (
                  approvalRequests?.map((request: ApprovalRequest) => (
                    <div key={request.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{request.workflow.name}</h4>
                            <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{request.workflow.description}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>Requested by: {request.user.firstName} {request.user.lastName}</span>
                            <span>Step: {request.currentStep}/{request.workflow.steps.length}</span>
                            <span>{new Date(request.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => approvalActionMutation.mutate({ requestId: request.id, action: 'approve' })}
                            disabled={request.status !== 'PENDING'}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => approvalActionMutation.mutate({ requestId: request.id, action: 'reject' })}
                            disabled={request.status !== 'PENDING'}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}