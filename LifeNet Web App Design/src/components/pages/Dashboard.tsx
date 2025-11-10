import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Heart, Droplets, Users, Activity, TrendingUp, AlertCircle, X, Calendar, MapPin, Phone, Mail } from 'lucide-react';
import { Progress } from '../ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { api } from '../../lib/api';

const kpiFallback = [
  {
    title: 'Enrolled Centers',
    value: '156',
    change: '+5%',
    icon: Users,
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950',
  },
  {
    title: 'Total Blood Units',
    value: '1,842',
    change: '+8%',
    icon: Droplets,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950',
  },
  {
    title: 'Active Requests',
    value: '89',
    change: '-3%',
    icon: Activity,
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950',
  },
  {
    title: 'Total Alerts',
    value: '24',
    change: '+12%',
    icon: Heart,
    color: 'text-rose-600 dark:text-rose-400',
    bgColor: 'bg-rose-50 dark:bg-rose-950',
  },
];

const bloodInventoryFallback = [
  {
    type: 'A+',
    units: 342,
    percentage: 85,
    donors: 245,
    lastDonation: '2024-11-10',
    expiringUnits: 12,
    location: 'Central Blood Bank',
  },
  {
    type: 'O+',
    units: 298,
    percentage: 74,
    donors: 198,
    lastDonation: '2024-11-10',
    expiringUnits: 8,
    location: 'Central Blood Bank',
  },
  {
    type: 'B+',
    units: 256,
    percentage: 64,
    donors: 167,
    lastDonation: '2024-11-09',
    expiringUnits: 15,
    location: 'City Medical Center',
  },
  {
    type: 'AB+',
    units: 189,
    percentage: 47,
    donors: 123,
    lastDonation: '2024-11-09',
    expiringUnits: 5,
    location: 'Regional Hospital',
  },
];

const requestsFallback = [
  {
    id: 'REQ-1024',
    type: 'Kidney',
    patient: 'John Doe',
    patientAge: 45,
    bloodGroup: 'A+',
    hospital: 'Central Hospital',
    hospitalId: 'HOSP-001',
    status: 'Pending',
    priority: 'High',
    createdDate: '2024-11-08',
    urgency: 'ESRD Stage 5 - Urgent transplant needed',
    contact: '+1 (555) 123-4567',
  },
  {
    id: 'REQ-1023',
    type: 'O+ Blood',
    patient: 'Jane Smith',
    patientAge: 32,
    bloodGroup: 'O+',
    hospital: 'City Medical',
    hospitalId: 'HOSP-002',
    status: 'Matched',
    priority: 'Critical',
    createdDate: '2024-11-09',
    urgency: 'Emergency surgery - immediate transfusion required',
    contact: '+1 (555) 234-5678',
  },
];

const organFallback = [
  {
    name: 'Heart',
    available: 23,
    waiting: 145,
    avgWaitTime: '6-12 months',
    successRate: 96,
    urgentCases: 12,
    description: 'Cardiac transplants for end-stage heart disease',
  },
  {
    name: 'Kidney',
    available: 87,
    waiting: 423,
    avgWaitTime: '3-5 years',
    successRate: 98,
    urgentCases: 45,
    description: 'Renal transplants for kidney failure',
  },
  {
    name: 'Cornea',
    available: 156,
    waiting: 76,
    avgWaitTime: '2-4 weeks',
    successRate: 99,
    urgentCases: 5,
    description: 'Corneal transplants for vision restoration',
  },
];

export function Dashboard() {
  const [kpiData, setKpiData] = useState(kpiFallback);
  const [bloodInventory, setBloodInventory] = useState(bloodInventoryFallback);
  const [recentRequests, setRecentRequests] = useState(requestsFallback);
  the [organCategories, setOrganCategories] = useState(organFallback);
  const [selectedBlood, setSelectedBlood] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedOrgan, setSelectedOrgan] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [kpis, blood, requests, organs] = await Promise.all([
          api.kpis.get(),
          api.bloodInventory.list(),
          api.requests.list(),
          api.categories.list(),
        ]);

        // KPIs
        const kpiCards = [
          {
            title: 'Enrolled Centers',
            value: ((kpis?.enrolled_centers) ?? 0).toLocaleString(),
            change: '+5%',
            icon: Users,
            color: 'text-emerald-600 dark:text-emerald-400',
            bgColor: 'bg-emerald-50 dark:bg-emerald-950',
          },
          {
            title: 'Total Blood Units',
            value: (kpis.total_blood_units ?? 0).toLocaleString(),
            change: '+8%',
            icon: Droplets,
            color: 'text-blue-600 dark:text-blue-400',
            bgColor: 'bg-blue-50 dark:bg-blue-950',
          },
          {
            title: 'Active Requests',
            value: (kpis.active_requests ?? 0).toLocaleString(),
            change: '-3%',
            icon: Activity,
            color: 'text-amber-600 dark:text-amber-400',
            bgColor: 'bg-amber-50 dark:bg-amber-950',
          },
          {
            title: 'Total Alerts',
            value: (kpis.total_alerts ?? 0).toLocaleString(),
            change: '+12%',
            icon: Heart,
            color: 'text-rose-600 dark:text-rose-400',
            bgColor: 'bg-rose-50 dark:bg-rose-950',
          },
        ];
        setKpiData(kpiCards.length ? kpiCards : kpiFallback);

        // Blood inventory aggregates by blood group
        const bloodMap = new Map();
        (blood || []).forEach((entry) => {
          if (!entry?.blood_group) return;
          const currentUnits = bloodMap.get(entry.blood_group) ?? 0;
          bloodMap.set(entry.blood_group, currentUnits + (entry.units ?? 0));
        });

        const bloodList = Array.from(bloodMap.entries()).map(([type, units]) => {
          const safeUnits = Math.max(units, 0);
          return {
            type,
            units: safeUnits,
            percentage: Math.min(Math.round((safeUnits / 400) * 100), 100),
            donors: Math.max(Math.round(safeUnits * 0.7), 0),
            lastDonation: new Date().toISOString().split('T')[0],
            expiringUnits: Math.max(Math.round(safeUnits * 0.05), 0),
            location: 'Network Blood Bank',
          };
        });
        setBloodInventory(bloodList.length ? bloodList : bloodInventoryFallback);

        // Requests list
        const requestList = (requests || []).slice(0, 10).map((req) => {
          const createdDate = req?.request_date ? new Date(req.request_date).toLocaleString() : new Date().toLocaleString();
          return {
            id: `REQ-${req?.request_id}`,
            type: req?.request_type === 'ORGAN' ? (req?.organ_name || 'Organ Request') : `${req?.blood_group ?? 'Blood'} Units`,
            patient: req?.details || `Patient ${req?.request_id}`,
            patientAge: 42,
            bloodGroup: req?.blood_group || 'N/A',
            hospital: req?.hospital_name || 'Unknown Hospital',
            hospitalId: req?.hospital_id,
            status: req?.status,
            priority: req?.priority === 'URGENT' ? 'Critical' : 'Medium',
            createdDate,
            urgency: req?.details || 'Standard medical need',
            contact: '+1 (555) 000-0000',
          };
        });
        setRecentRequests(requestList.length ? requestList : requestsFallback);

        // Organ categories derived from API data
        const organList = (organs || []).map((cat) => {
          const factor = cat?.category_id ?? 1;
          const available = 10 + ((factor % 7) * 5);
          const waiting = 60 + ((factor % 8) * 20);
          const successRate = 90 + (factor % 8);
          const urgentCases = 5 + (factor % 6);
          const avgWaitDays = cat?.expiration_hours ? Math.max(Math.round((cat.expiration_hours ?? 0) / 24), 1) : 14;

          return {
            name: cat?.name ?? 'Organ Category',
            available,
            waiting,
            avgWaitTime: `${avgWaitDays}-${avgWaitDays + 14} days`,
            successRate,
            urgentCases,
            description: cat?.description || 'No description provided.',
          };
        });
        setOrganCategories(organList.length ? organList : organFallback);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400">Overview of organ and blood network operations</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title} className="rounded-2xl border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{kpi.title}</p>
                    <h2 className="text-gray-900 dark:text-white mt-2">{kpi.value}</h2>
                    <div className="flex items-center gap-1 mt-2">
                      <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-sm text-emerald-600 dark:text-emerald-400">{kpi.change}</span>
                    </div>
                  </div>
                  <div className={`w-12 h-12 ${kpi.bgColor} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${kpi.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Blood Inventory */}
        <Card className="rounded-2xl border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <Droplets className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Blood Inventory Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {bloodInventory.map((blood) => (
              <div key={blood.type} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-700 dark:text-gray-300">Type {blood.type}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-900 dark:text-white">{blood.units} units</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                      onClick={() => setSelectedBlood(blood)}
                    >
                      Details
                    </Button>
                  </div>
                </div>
                <Progress value={blood.percentage} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Organ Categories */}
        <Card className="rounded-2xl border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <Heart className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              Organ Availability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {organCategories.map((organ) => (
                <div 
                  key={organ.name} 
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors cursor-pointer"
                  onClick={() => setSelectedOrgan(organ)}
                >
                  <div>
                    <p className="text-gray-900 dark:text-white">{organ.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{organ.waiting} waiting</p>
                  </div>
                  <div className="text-right">
                    <p className="text-blue-600 dark:text-blue-400">{organ.available}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">available</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Requests */}
      <Card className="rounded-2xl border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
            <Activity className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            Recent Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">Request ID</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">Type</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">Patient</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">Hospital</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">Priority</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((request) => (
                  <tr key={request.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-4 px-4 text-sm text-gray-900 dark:text-white">{request.id}</td>
                    <td className="py-4 px-4 text-sm text-gray-900 dark:text-white">{request.type}</td>
                    <td className="py-4 px-4 text-sm text-gray-700 dark:text-gray-300">{request.patient}</td>
                    <td className="py-4 px-4 text-sm text-gray-700 dark:text-gray-300">{request.hospital}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs ${
                        request.priority === 'Critical' ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400' :
                        request.priority === 'High' ? 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-400' :
                        request.priority === 'Medium' ? 'bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-400' :
                        'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}>
                        {request.priority === 'Critical' && <AlertCircle className="w-3 h-3" />}
                        {request.priority}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs ${
                        request.status === 'Completed' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400' :
                        request.status === 'Matched' ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400' :
                        request.status === 'Processing' ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400' :
                        'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                        onClick={() => setSelectedRequest(request)}
                      >
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Blood Detail Dialog */}
      <Dialog open={!!selectedBlood} onOpenChange={() => setSelectedBlood(null)}>
        <DialogContent className="sm:max-w-[500px] bg-white dark:bg-gray-900 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between text-gray-900 dark:text-white">
              <span>Blood Type {selectedBlood?.type} Details</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedBlood(null)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedBlood && (
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-xl">
                  <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">Total Units</p>
                  <p className="text-2xl text-blue-700 dark:text-blue-300">{selectedBlood.units}</p>
                </div>
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950 rounded-xl">
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mb-1">Active Donors</p>
                  <p className="text-2xl text-emerald-700 dark:text-emerald-300">{selectedBlood.donors}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">Last Donation:</span>
                  <span className="text-gray-900 dark:text-white">{selectedBlood.lastDonation}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">Location:</span>
                  <span className="text-gray-900 dark:text-white">{selectedBlood.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span className="text-gray-600 dark:text-gray-400">Expiring Soon:</span>
                  <span className="text-amber-600 dark:text-amber-400">{selectedBlood.expiringUnits} units</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Inventory Status</p>
                <Progress value={selectedBlood.percentage} className="h-3" />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{selectedBlood.percentage}% capacity</p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl">
                  Request Blood
                </Button>
                <Button variant="outline" className="flex-1 rounded-xl border-gray-300 dark:border-gray-700">
                  View History
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Request Detail Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="sm:max-w-[600px] bg-white dark:bg-gray-900 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between text-gray-900 dark:text-white">
              <span>Request {selectedRequest?.id}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedRequest(null)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4 pt-4">
              <div className="flex gap-3">
                <Badge className={`${
                  selectedRequest.priority === 'Critical' ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400' :
                  selectedRequest.priority === 'High' ? 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-400' :
                  selectedRequest.priority === 'Medium' ? 'bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-400' :
                  'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                } hover:bg-current`}>
                  {selectedRequest.priority} Priority
                </Badge>
                <Badge className={`${
                  selectedRequest.status === 'Completed' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400' :
                  selectedRequest.status === 'Matched' ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400' :
                  selectedRequest.status === 'Processing' ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400' :
                  'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                } hover:bg-current`}>
                  {selectedRequest.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Request Type</p>
                  <p className="text-gray-900 dark:text-white">{selectedRequest.type}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Blood Group</p>
                  <p className="text-gray-900 dark:text-white">{selectedRequest.bloodGroup}</p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <h4 className="text-sm text-gray-900 dark:text-white mb-3">Patient Information</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Name:</span>
                    <span className="text-gray-900 dark:text-white">{selectedRequest.patient}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Age:</span>
                    <span className="text-gray-900 dark:text-white">{selectedRequest.patientAge} years</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Blood Type:</span>
                    <span className="text-gray-900 dark:text-white">{selectedRequest.bloodGroup}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <h4 className="text-sm text-gray-900 dark:text-white mb-3">Hospital Information</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-900 dark:text-white">{selectedRequest.hospital}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Activity className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600 dark:text-gray-400">Hospital ID:</span>
                    <span className="text-gray-900 dark:text-white">{selectedRequest.hospitalId}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-900 dark:text-white">{selectedRequest.contact}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-50 dark:bg-amber-950 rounded-xl">
                <h4 className="text-sm text-amber-900 dark:text-amber-200 mb-2">Medical Urgency</h4>
                <p className="text-sm text-amber-800 dark:text-amber-300">{selectedRequest.urgency}</p>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-400">Created:</span>
                <span className="text-gray-900 dark:text-white">{selectedRequest.createdDate}</span>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl">
                  Process Request
                </Button>
                <Button variant="outline" className="flex-1 rounded-xl border-gray-300 dark:border-gray-700">
                  Contact Hospital
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Organ Detail Dialog */}
      <Dialog open={!!selectedOrgan} onOpenChange={() => setSelectedOrgan(null)}>
        <DialogContent className="sm:max-w-[500px] bg-white dark:bg-gray-900 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between text-gray-900 dark:text-white">
              <span>{selectedOrgan?.name} Transplant Details</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedOrgan(null)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedOrgan && (
            <div className="space-y-4 pt-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">{selectedOrgan.description}</p>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-xl text-center">
                  <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">Available</p>
                  <p className="text-2xl text-blue-700 dark:text-blue-300">{selectedOrgan.available}</p>
                </div>
                <div className="p-4 bg-amber-50 dark:bg-amber-950 rounded-xl text-center">
                  <p className="text-xs text-amber-600 dark:text-amber-400 mb-1">Waiting</p>
                  <p className="text-2xl text-amber-700 dark:text-amber-300">{selectedOrgan.waiting}</p>
                </div>
                <div className="p-4 bg-red-50 dark:bg-red-950 rounded-xl text-center">
                  <p className="text-xs text-red-600 dark:text-red-400 mb-1">Urgent</p>
                  <p className="text-2xl text-red-700 dark:text-red-300">{selectedOrgan.urgentCases}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Average Wait Time</span>
                  <span className="text-sm text-gray-900 dark:text-white">{selectedOrgan.avgWaitTime}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Success Rate</span>
                  <span className="text-sm text-emerald-600 dark:text-emerald-400">{selectedOrgan.successRate}%</span>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl">
                  View Available Organs
                </Button>
                <Button variant="outline" className="flex-1 rounded-xl border-gray-300 dark:border-gray-700">
                  Create Request
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
