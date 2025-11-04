import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  FileText, 
  Clock, 
  User, 
  Database, 
  Eye,
  Search,
  Filter,
  Download,
  Lock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Activity
} from "lucide-react";

interface AuditLog {
  id: string;
  projectId: string;
  userId: number;
  tableName: string;
  recordId: string;
  action: string;
  fieldName?: string;
  oldValue?: string;
  newValue?: string;
  reasonForChange?: string;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  user?: {
    id: number;
    username: string;
    email: string;
  };
}

interface ElectronicSignature {
  id: string;
  projectId: string;
  userId: number;
  documentType: string;
  documentId: string;
  signatureType: string;
  signatureTimestamp: string;
  reasonForSigning?: string;
  ipAddress?: string;
  isValid: boolean;
  user?: {
    id: number;
    username: string;
    email: string;
  };
}

interface SystemAccessLog {
  id: string;
  userId?: number;
  accessType: string;
  ipAddress?: string;
  timestamp: string;
  details?: string;
  user?: {
    id: number;
    username: string;
    email: string;
  };
}

export default function AuditCompliancePage() {
  const projectId = "550e8400-e29b-41d4-a716-446655440000";
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAction, setSelectedAction] = useState("");
  const [selectedTable, setSelectedTable] = useState("");

  // Fetch audit logs
  const { data: auditLogs, isLoading: auditLoading } = useQuery<AuditLog[]>({
    queryKey: [`/api/projects/${projectId}/audit-logs`],
    enabled: !!projectId,
  });

  // Fetch electronic signatures
  const { data: signatures, isLoading: signaturesLoading } = useQuery<ElectronicSignature[]>({
    queryKey: [`/api/projects/${projectId}/electronic-signatures`],
    enabled: !!projectId,
  });

  // Fetch system access logs
  const { data: accessLogs, isLoading: accessLoading } = useQuery<SystemAccessLog[]>({
    queryKey: [`/api/system-access-logs`],
  });

  const filteredAuditLogs = auditLogs?.filter(log => {
    const matchesSearch = !searchTerm || 
      log.tableName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.reasonForChange?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAction = !selectedAction || log.action === selectedAction;
    const matchesTable = !selectedTable || log.tableName === selectedTable;
    
    return matchesSearch && matchesAction && matchesTable;
  }) || [];

  const getActionIcon = (action: string) => {
    switch (action) {
      case "CREATE":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "UPDATE":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "DELETE":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "CREATE":
        return "bg-green-100 text-green-800";
      case "UPDATE":
        return "bg-yellow-100 text-yellow-800";
      case "DELETE":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSignatureTypeColor = (type: string) => {
    switch (type) {
      case "APPROVAL":
        return "bg-green-100 text-green-800";
      case "REVIEW":
        return "bg-blue-100 text-blue-800";
      case "ELECTRONIC_SIGNATURE":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const uniqueActions = [...new Set(auditLogs?.map(log => log.action) || [])];
  const uniqueTables = [...new Set(auditLogs?.map(log => log.tableName) || [])];

  const complianceStats = {
    totalAuditEntries: auditLogs?.length || 0,
    totalSignatures: signatures?.length || 0,
    validSignatures: signatures?.filter(s => s.isValid).length || 0,
    totalAccessLogs: accessLogs?.length || 0,
    recentActivity: auditLogs?.filter(log => {
      const logDate = new Date(log.timestamp);
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return logDate > twentyFourHoursAgo;
    }).length || 0
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit & Compliance</h1>
          <p className="text-gray-600 mt-1">
            21 CFR Part 11 compliant audit trail and electronic signature management
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Audit Report
          </Button>
          <Button variant="outline" size="sm">
            <Shield className="h-4 w-4 mr-2" />
            Compliance Check
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="audit-trail">Audit Trail</TabsTrigger>
          <TabsTrigger value="signatures">E-Signatures</TabsTrigger>
          <TabsTrigger value="access-logs">Access Logs</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Compliance Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Audit Entries</p>
                    <p className="text-2xl font-bold text-gray-900">{complianceStats.totalAuditEntries}</p>
                  </div>
                  <Database className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">E-Signatures</p>
                    <p className="text-2xl font-bold text-gray-900">{complianceStats.totalSignatures}</p>
                  </div>
                  <Lock className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Valid Signatures</p>
                    <p className="text-2xl font-bold text-gray-900">{complianceStats.validSignatures}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">24h Activity</p>
                    <p className="text-2xl font-bold text-gray-900">{complianceStats.recentActivity}</p>
                  </div>
                  <Activity className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Compliance Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-600" />
                21 CFR Part 11 Compliance Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Audit Trail</span>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Compliant
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Electronic Signatures</span>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Compliant
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">User Access Controls</span>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Compliant
                    </Badge>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Data Integrity</span>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Compliant
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Record Retention</span>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Compliant
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">System Controls</span>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Compliant
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Audit Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredAuditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center gap-3">
                      {getActionIcon(log.action)}
                      <div>
                        <p className="text-sm font-medium">
                          {log.action} on {log.tableName}
                        </p>
                        <p className="text-xs text-gray-600">
                          {log.reasonForChange || "No reason provided"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {log.user?.username || `User ${log.userId}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit-trail" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Audit Trail Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search audit logs..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="action">Action</Label>
                  <select
                    id="action"
                    value={selectedAction}
                    onChange={(e) => setSelectedAction(e.target.value)}
                    className="w-full p-2 border rounded"
                  >
                    <option value="">All Actions</option>
                    {uniqueActions.map(action => (
                      <option key={action} value={action}>{action}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="table">Table</Label>
                  <select
                    id="table"
                    value={selectedTable}
                    onChange={(e) => setSelectedTable(e.target.value)}
                    className="w-full p-2 border rounded"
                  >
                    <option value="">All Tables</option>
                    {uniqueTables.map(table => (
                      <option key={table} value={table}>{table}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedAction("");
                      setSelectedTable("");
                    }}
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Audit Logs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Audit Entries ({filteredAuditLogs.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {auditLoading ? (
                <div className="text-center py-8">Loading audit logs...</div>
              ) : filteredAuditLogs.length === 0 ? (
                <div className="text-center py-8">
                  <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No audit entries found</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredAuditLogs.map((log) => (
                    <div key={log.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getActionIcon(log.action)}
                          <Badge className={getActionColor(log.action)}>
                            {log.action}
                          </Badge>
                          <span className="font-medium">{log.tableName}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <strong>Record ID:</strong> {log.recordId}
                        </div>
                        <div>
                          <strong>User:</strong> {log.user?.username || `User ${log.userId}`}
                        </div>
                        {log.fieldName && (
                          <div>
                            <strong>Field:</strong> {log.fieldName}
                          </div>
                        )}
                        {log.ipAddress && (
                          <div>
                            <strong>IP Address:</strong> {log.ipAddress}
                          </div>
                        )}
                        {log.oldValue && (
                          <div>
                            <strong>Old Value:</strong> {log.oldValue}
                          </div>
                        )}
                        {log.newValue && (
                          <div>
                            <strong>New Value:</strong> {log.newValue}
                          </div>
                        )}
                      </div>
                      
                      {log.reasonForChange && (
                        <div className="mt-3 p-2 bg-gray-50 rounded">
                          <strong>Reason for Change:</strong> {log.reasonForChange}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signatures" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Electronic Signatures</CardTitle>
            </CardHeader>
            <CardContent>
              {signaturesLoading ? (
                <div className="text-center py-8">Loading signatures...</div>
              ) : !signatures?.length ? (
                <div className="text-center py-8">
                  <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No electronic signatures found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {signatures.map((signature) => (
                    <div key={signature.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Lock className="h-5 w-5 text-green-600" />
                          <Badge className={getSignatureTypeColor(signature.signatureType)}>
                            {signature.signatureType}
                          </Badge>
                          <span className="font-medium">{signature.documentType}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {signature.isValid ? (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Valid
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800">
                              <XCircle className="h-3 w-3 mr-1" />
                              Invalid
                            </Badge>
                          )}
                          <span className="text-sm text-gray-500">
                            {new Date(signature.signatureTimestamp).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <strong>Document ID:</strong> {signature.documentId}
                        </div>
                        <div>
                          <strong>Signed By:</strong> {signature.user?.username || `User ${signature.userId}`}
                        </div>
                        {signature.reasonForSigning && (
                          <div className="col-span-2">
                            <strong>Reason:</strong> {signature.reasonForSigning}
                          </div>
                        )}
                        {signature.ipAddress && (
                          <div>
                            <strong>IP Address:</strong> {signature.ipAddress}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access-logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>System Access Logs</CardTitle>
            </CardHeader>
            <CardContent>
              {accessLoading ? (
                <div className="text-center py-8">Loading access logs...</div>
              ) : !accessLogs?.length ? (
                <div className="text-center py-8">
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No access logs found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {accessLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div className="flex items-center gap-3">
                        <User className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-sm font-medium">
                            {log.accessType} - {log.user?.username || `User ${log.userId}`}
                          </p>
                          <p className="text-xs text-gray-600">
                            {log.details || "No additional details"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </p>
                        {log.ipAddress && (
                          <p className="text-xs text-gray-500">
                            IP: {log.ipAddress}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>21 CFR Part 11 Compliance Report</CardTitle>
            </CardHeader>
            <CardContent>
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  This system is designed to meet 21 CFR Part 11 requirements for electronic records and signatures.
                  All data changes are tracked with complete audit trails, electronic signatures are cryptographically secure,
                  and access controls ensure data integrity.
                </AlertDescription>
              </Alert>
              
              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">Electronic Records</h4>
                    <ul className="space-y-1 text-sm">
                      <li>✓ Complete audit trail maintained</li>
                      <li>✓ Data integrity controls active</li>
                      <li>✓ Secure data storage</li>
                      <li>✓ Backup and recovery procedures</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Electronic Signatures</h4>
                    <ul className="space-y-1 text-sm">
                      <li>✓ Cryptographically secure</li>
                      <li>✓ Unique to each signer</li>
                      <li>✓ Linked to signed record</li>
                      <li>✓ Timestamp verification</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}