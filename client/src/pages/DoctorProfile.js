import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  FaStar, 
  FaStethoscope, 
  FaClock, 
  FaVideo, 
  FaGraduationCap,
  FaAward,
  FaHospital,
  FaCalendarCheck,
  FaArrowLeft,
  FaUserMd
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const DoctorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    fetchDoctorProfile();
  }, [id]);

  const fetchDoctorProfile = async () => {
    try {
      const response = await axios.get(`/api/doctors/${id}`);
      setDoctor(response.data);
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookConsultation = () => {
    if (!isAuthenticated) {
      alert('Please login to book a consultation');
      navigate('/login');
      return;
    }
    navigate(`/consultation/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading doctor profile...</p>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <FaUserMd className="text-6xl text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Doctor Not Found</h2>
          <p className="text-gray-500 mb-6">The doctor profile you're looking for doesn't exist.</p>
          <Link 
            to="/doctors"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            View All Doctors
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <FaArrowLeft /> Back to Doctors
        </button>

        {/* Doctor Header Card */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 h-32"></div>
          <div className="px-6 pb-6">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-6 -mt-16">
              {/* Profile Image */}
              <div className="relative">
                {doctor.profileImage ? (
                  <img
                    src={doctor.profileImage}
                    alt={doctor.user?.name}
                    className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg bg-blue-100 flex items-center justify-center">
                    <FaUserMd className="text-5xl text-blue-600" />
                  </div>
                )}
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
              </div>

              {/* Doctor Info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                      Dr. {doctor.user?.name || 'Unknown Doctor'}
                    </h1>
                    <p className="text-xl text-gray-600 mt-1">{doctor.specialization}</p>
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1">
                        <FaStar className="text-yellow-400" />
                        <span className="font-semibold text-gray-900">
                          {doctor.rating || 4.8}
                        </span>
                        <span className="text-gray-500 text-sm">
                          ({doctor.reviews?.length || 0} reviews)
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <FaClock className="text-blue-600" />
                        <span>{doctor.experience || 0} years experience</span>
                      </div>
                    </div>
                  </div>

                  {/* Book Button */}
                  <button
                    onClick={handleBookConsultation}
                    className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <FaVideo /> Book Video Consultation
                  </button>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <FaUserMd className="text-2xl text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{doctor.totalPatients || 500}+</p>
                    <p className="text-sm text-gray-600">Patients</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <FaCalendarCheck className="text-2xl text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{doctor.consultations || 1200}+</p>
                    <p className="text-sm text-gray-600">Consultations</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 text-center">
                    <FaAward className="text-2xl text-purple-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{doctor.awards || 5}+</p>
                    <p className="text-sm text-gray-600">Awards</p>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4 text-center">
                    <FaStar className="text-2xl text-orange-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{doctor.rating || 4.8}</p>
                    <p className="text-sm text-gray-600">Rating</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex gap-8 px-6">
              <button
                onClick={() => setActiveTab('about')}
                className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                  activeTab === 'about'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                About
              </button>
              <button
                onClick={() => setActiveTab('education')}
                className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                  activeTab === 'education'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Education & Experience
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                  activeTab === 'reviews'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Reviews
              </button>
              <button
                onClick={() => setActiveTab('availability')}
                className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                  activeTab === 'availability'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Availability
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'about' && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">About Dr. {doctor.user?.name}</h3>
                <p className="text-gray-700 leading-relaxed mb-6">
                  {doctor.bio || 'No bio available for this doctor.'}
                </p>

                <h4 className="text-lg font-semibold text-gray-900 mb-3">Specializations</h4>
                <div className="flex flex-wrap gap-2 mb-6">
                  {doctor.specializations?.length > 0 ? (
                    doctor.specializations.map((spec, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                      >
                        {spec}
                      </span>
                    ))
                  ) : (
                    <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                      {doctor.specialization}
                    </span>
                  )}
                </div>

                <h4 className="text-lg font-semibold text-gray-900 mb-3">Languages</h4>
                <div className="flex flex-wrap gap-2">
                  {doctor.languages?.length > 0 ? (
                    doctor.languages.map((lang, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {lang}
                      </span>
                    ))
                  ) : (
                    <>
                      <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm">English</span>
                      <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm">Bangla</span>
                    </>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'education' && (
              <div>
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FaGraduationCap className="text-blue-600" /> Education
                  </h3>
                  <div className="space-y-4">
                    {doctor.education?.length > 0 ? (
                      doctor.education.map((edu, index) => (
                        <div key={index} className="border-l-4 border-blue-600 pl-4 py-2">
                          <h4 className="font-semibold text-gray-900">{edu.degree}</h4>
                          <p className="text-gray-600">{edu.institution}</p>
                          <p className="text-sm text-gray-500">{edu.year}</p>
                        </div>
                      ))
                    ) : (
                      <div className="border-l-4 border-blue-600 pl-4 py-2">
                        <h4 className="font-semibold text-gray-900">MBBS</h4>
                        <p className="text-gray-600">Medical University</p>
                        <p className="text-sm text-gray-500">2010 - 2015</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FaHospital className="text-green-600" /> Experience
                  </h3>
                  <div className="space-y-4">
                    {doctor.workExperience?.length > 0 ? (
                      doctor.workExperience.map((exp, index) => (
                        <div key={index} className="border-l-4 border-green-600 pl-4 py-2">
                          <h4 className="font-semibold text-gray-900">{exp.position}</h4>
                          <p className="text-gray-600">{exp.hospital}</p>
                          <p className="text-sm text-gray-500">{exp.duration}</p>
                        </div>
                      ))
                    ) : (
                      <div className="border-l-4 border-green-600 pl-4 py-2">
                        <h4 className="font-semibold text-gray-900">Senior Consultant</h4>
                        <p className="text-gray-600">City Hospital</p>
                        <p className="text-sm text-gray-500">{doctor.experience || 5} years</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Patient Reviews</h3>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FaStar
                          key={star}
                          className={
                            star <= (doctor.rating || 4.8)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }
                        />
                      ))}
                    </div>
                    <span className="text-2xl font-bold text-gray-900">
                      {doctor.rating || 4.8}
                    </span>
                    <span className="text-gray-600">
                      ({doctor.reviews?.length || 0} reviews)
                    </span>
                  </div>
                </div>

                <div className="space-y-6">
                  {doctor.reviews?.length > 0 ? (
                    doctor.reviews.map((review, index) => (
                      <div key={index} className="border-b border-gray-200 pb-6">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-semibold text-gray-900">{review.patientName}</h4>
                            <div className="flex items-center gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FaStar
                                  key={star}
                                  className={
                                    star <= review.rating
                                      ? 'text-yellow-400 text-sm'
                                      : 'text-gray-300 text-sm'
                                  }
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-sm text-gray-500">{review.date}</span>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <FaStar className="text-5xl text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No reviews yet</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'availability' && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Consultation Schedule</h3>
                <div className="mb-6">
                  <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-lg">
                    <div className="w-3 h-3 bg-green-600 rounded-full animate-pulse"></div>
                    <span className="font-medium">Available for consultation</span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-blue-50 rounded-lg p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FaVideo className="text-blue-600" /> Video Consultation
                    </h4>
                    <p className="text-3xl font-bold text-blue-600 mb-2">
                      ৳{doctor.consultationFee || 800}
                    </p>
                    <p className="text-sm text-gray-600 mb-4">30 minutes session</p>
                    <button
                      onClick={handleBookConsultation}
                      className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Book Now
                    </button>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FaClock className="text-gray-600" /> Working Hours
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Monday - Friday</span>
                        <span className="font-medium text-gray-900">9:00 AM - 5:00 PM</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Saturday</span>
                        <span className="font-medium text-gray-900">10:00 AM - 2:00 PM</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sunday</span>
                        <span className="font-medium text-red-600">Closed</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;
