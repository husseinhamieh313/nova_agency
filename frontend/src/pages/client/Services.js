import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Field from '../../components/Field';
import ServicePicture from '../../components/ServicePicture';
import { pictureName } from '../../lib/objectName';
import { EditDrawer, Loading, PageTitle, StatusTag } from '../../components/dash/ui';
import { Check, ArrowRight } from 'lucide-react';

const ClientServices = () => {
  const [services, setServices] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    fetchServices();
    fetchRequests();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await axios.get('/public/services');
      setServices(res.data);
    } catch (error) {
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await axios.get('/client/dashboard');
      setServiceRequests(res.data.serviceRequests || []);
    } catch (error) {
      console.error('Requests fetch error:', error);
    }
  };

  const handleRequest = async (values) => {
    await axios.post('/client/service-requests', { service_id: selectedService.id, ...values });
    toast.success('Request sent');
    fetchRequests();
  };

  if (loading) return <Loading />;

  return (
    <>
      <PageTitle title="Services" />
      {/* My Requests */}
      {serviceRequests.length > 0 && (
        <div className="border border-black bg-white overflow-hidden mb-8">
          <div className="p-6 border-b border-neutral-300">
            <h2 className="text-lg font-bold">My Service Requests</h2>
          </div>
          <div className="divide-y divide-neutral-300">
            {serviceRequests.map((req) => (
              <div key={req.id} className="p-4 flex items-center justify-between hover:bg-neutral-100 transition-colors">
                <div>
                  <h3 className="font-semibold text-black">{req.service_name}</h3>
                  <p className="text-sm text-neutral-700">
                    Budget: ${req.budget || 'Not specified'} | Timeline: {req.timeline || 'Not specified'}
                  </p>
                </div>
                <StatusTag status={req.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Services */}
      <h2 className="text-2xl font-bold mb-6">Available Services</h2>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {services.map((service, index) => (
          <div key={service.id} className="border border-black bg-white overflow-hidden hover:bg-nova-50">
            <div className="p-6">
              <ServicePicture slug={pictureName(service)} className="mb-4 h-32 w-full object-cover" />
              <h3 className="text-xl font-bold mb-2">{service.title}</h3>
              <p className="text-neutral-700 mb-4">{service.description}</p>

              {service.features && Array.isArray(service.features) && (
                <ul className="space-y-2 mb-4">
                  {service.features.slice(0, 4).map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-neutral-700">
                      <Check className="w-4 h-4 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-neutral-300">
                <span className="text-nova-600 font-semibold">{service.price_range}</span>
                <button onClick={() => setSelectedService(service)} className="btn-primary text-sm flex items-center gap-2">
                  Request <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedService && (
        <EditDrawer
          title={`Request ${selectedService.title}`}
          saveLabel="Send request"
          initial={{ requirements: '', budget: '', timeline: '' }}
          onSave={handleRequest}
          onClose={() => setSelectedService(null)}
        >
          {({ bind }) => (
            <>
              <Field label="What do you need?" as="textarea" rows={5} maxLength={5000} {...bind('requirements')} />
              <Field label="Budget in dollars" type="number" min="0" step="any" optional {...bind('budget')} />
              <Field label="Timeline" optional maxLength={100} placeholder="For example, 2 weeks" {...bind('timeline')} />
            </>
          )}
        </EditDrawer>
      )}
    </>
  );
};

export default ClientServices;
