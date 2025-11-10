import { useState } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Search, Eye, X, Calendar, MapPin, User, Activity } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

const organs = [
  {
    organ_id: 'ORG-001',
    category: 'Heart',
    description: 'Available heart for immediate transplant. Priority for local recipients.',
    time_window: '4 hours',
    units: 2,
    pin_code: 'A27M9',
    status: 'Available',
    blood_group: 'A+',
    donor_age: 34,
    harvest_date: '2024-11-10',
    hospital: 'Central Hospital',
    location: 'New York, NY',
    compatibility_score: 95,
  },
  {
    organ_id: 'ORG-002',
    category: 'Kidney',
    description: 'Available kidney for immediate transplant. Priority for local recipients.',
    time_window: '24 hours',
    units: 1,
    pin_code: 'L89EK4',
    status: 'Available',
    blood_group: 'O+',
    donor_age: 42,
    harvest_date: '2024-11-09',
    hospital: 'City Medical Center',
    location: 'Los Angeles, CA',
    compatibility_score: 92,
  },
  {
    organ_id: 'ORG-003',
    category: 'Liver',
    description: 'Available liver for immediate transplant. Priority for local recipients.',
    time_window: '12 hours',
    units: 2,
    pin_code: 'LP90D5',
    status: 'Available',
    blood_group: 'B+',
    donor_age: 28,
    harvest_date: '2024-11-10',
    hospital: 'St. Mary\'s Hospital',
    location: 'Chicago, IL',
    compatibility_score: 88,
  },
  {
    organ_id: 'ORG-004',
    category: 'Lung',
    description: 'Available lung for immediate transplant. Priority for local recipients.',
    time_window: '6 hours',
    units: 1,
    pin_code: 'M34L7',
    status: 'Reserved',
    blood_group: 'AB+',
    donor_age: 45,
    harvest_date: '2024-11-07',
    hospital: 'General Hospital',
    location: 'Houston, TX',
    compatibility_score: 90,
  },
  {
    organ_id: 'ORG-005',
    category: 'Pancreas',
    description: 'Available pancreas for immediate transplant. Priority for local recipients.',
    time_window: '8 hours',
    units: 1,
    pin_code: 'P56N2',
    status: 'Available',
    blood_group: 'A-',
    donor_age: 31,
    harvest_date: '2024-11-08',
    hospital: 'University Medical Center',
    location: 'Boston, MA',
    compatibility_score: 94,
  },
  {
    organ_id: 'ORG-006',
    category: 'Kidney',
    description: 'Available kidney for immediate transplant. Priority for local recipients.',
    time_window: '24 hours',
    units: 2,
    pin_code: 'K78R9',
    status: 'Available',
    blood_group: 'O-',
    donor_age: 38,
    harvest_date: '2024-11-09',
    hospital: 'Memorial Hospital',
    location: 'Miami, FL',
    compatibility_score: 97,
  },
  {
    organ_id: 'ORG-007',
    category: 'Cornea',
    description: 'Available cornea for immediate transplant. Priority for local recipients.',
    time_window: '48 hours',
    units: 3,
    pin_code: 'C12Q4',
    status: 'Available',
    blood_group: 'B-',
    donor_age: 55,
    harvest_date: '2024-11-10',
    hospital: 'Regional Hospital',
    location: 'Seattle, WA',
    compatibility_score: 91,
  },
];

export function Organs() {
  const [selectedOrgan, setSelectedOrgan] = useState<typeof organs[0] | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrgans = organs.filter(organ => 
    organ.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    organ.pin_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    organ.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-gray-900">Available Organs</h1>
          <p className="text-gray-500">View and manage available organs for transplantation</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 rounded-xl">
          + Add Organ
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search by category, description, or PIN code..."
          className="pl-10 rounded-xl border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Quick Links Section */}
      <Card className="rounded-2xl border-gray-200 bg-white shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-gray-700 mb-4">Quick Links</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" className="rounded-xl border-gray-300">
              + Add Organ
            </Button>
            <Button variant="outline" className="rounded-xl border-gray-300 flex items-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
              Blood Bank
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Organs Table */}
      <Card className="rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="text-left py-4 px-6 text-sm text-gray-600 dark:text-gray-400">Category</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-600 dark:text-gray-400">Description</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-600 dark:text-gray-400">Time Window</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-600 dark:text-gray-400">Units</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-600 dark:text-gray-400">PIN Code</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-600 dark:text-gray-400">Status</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-600 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrgans.map((organ) => (
                  <tr key={organ.organ_id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <td className="py-4 px-6 text-sm text-gray-900 dark:text-white">{organ.category}</td>
                    <td className="py-4 px-6 text-sm text-gray-700 dark:text-gray-300 max-w-md">{organ.description}</td>
                    <td className="py-4 px-6 text-sm text-gray-900 dark:text-white">{organ.time_window}</td>
                    <td className="py-4 px-6 text-sm text-gray-900 dark:text-white">{organ.units}</td>
                    <td className="py-4 px-6 text-sm text-gray-900 dark:text-white">{organ.pin_code}</td>
                    <td className="py-4 px-6">
                      <Badge 
                        className={`rounded-lg ${
                          organ.status === 'Available' 
                            ? 'bg-blue-600 text-white hover:bg-blue-600' 
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                      >
                        {organ.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-6">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                        onClick={() => setSelectedOrgan(organ)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Organ Detail Dialog */}
      <Dialog open={!!selectedOrgan} onOpenChange={() => setSelectedOrgan(null)}>
        <DialogContent className="sm:max-w-[600px] bg-white dark:bg-gray-900 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between text-gray-900 dark:text-white">
              <span>Organ Details - {selectedOrgan?.organ_id}</span>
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
              <div className="flex gap-3">
                <Badge className={`${
                  selectedOrgan.status === 'Available' 
                    ? 'bg-blue-600 text-white hover:bg-blue-600' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                }`}>
                  {selectedOrgan.status}
                </Badge>
                <Badge className="bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
                  PIN: {selectedOrgan.pin_code}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-xl">
                  <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">Category</p>
                  <p className="text-lg text-blue-900 dark:text-blue-200">{selectedOrgan.category}</p>
                </div>
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950 rounded-xl">
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mb-1">Match Score</p>
                  <p className="text-lg text-emerald-900 dark:text-emerald-200">{selectedOrgan.compatibility_score}%</p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-3">
                <h4 className="text-sm text-gray-900 dark:text-white">Donor Information</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Activity className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600 dark:text-gray-400">Blood Group:</span>
                    <span className="text-gray-900 dark:text-white">{selectedOrgan.blood_group}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600 dark:text-gray-400">Donor Age:</span>
                    <span className="text-gray-900 dark:text-white">{selectedOrgan.donor_age} years</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600 dark:text-gray-400">Harvest Date:</span>
                    <span className="text-gray-900 dark:text-white">{selectedOrgan.harvest_date}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-3">
                <h4 className="text-sm text-gray-900 dark:text-white">Location Details</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-900 dark:text-white">{selectedOrgan.hospital}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">{selectedOrgan.location}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-50 dark:bg-amber-950 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span className="text-sm text-amber-900 dark:text-amber-200">Time Window</span>
                </div>
                <p className="text-amber-800 dark:text-amber-300">{selectedOrgan.time_window} remaining for transplant</p>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400">{selectedOrgan.description}</p>

              <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <Button 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl"
                  onClick={() => {
                    toast.success('Organ request initiated successfully!');
                    setSelectedOrgan(null);
                  }}
                >
                  Request Organ
                </Button>
                <Button variant="outline" className="flex-1 rounded-xl border-gray-300 dark:border-gray-700">
                  Contact Hospital
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
