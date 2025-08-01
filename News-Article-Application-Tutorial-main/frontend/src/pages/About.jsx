import React from "react"

const About = () => {
  return (
    <div 
      className="min-h-screen bg-gray-50 flex flex-col items-center"
      style={{
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: '2rem'
      }}
    >
      {/* Content Section */}
      <div 
        className="w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-12 md:py-16"
        style={{
          width: '100%',
          maxWidth: '72rem',
          padding: '2rem 1rem',
        }}
      >
        <div 
          className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center"
          style={{
            display: 'block'
          }}
        >
          {/* Left */}
          <div style={{ marginBottom: '2rem' }}>
            <h2 
              className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 sm:mb-4"
              style={{
                fontSize: '2rem',
                fontWeight: 'bold',
                color: '#1f2937',
                marginBottom: '1rem'
              }}
            >
              Who We Are
            </h2>

            <p 
              className="text-sm sm:text-base text-gray-600 leading-relaxed"
              style={{
                color: '#4b5563',
                lineHeight: '1.6',
                fontSize: '1rem',
                marginBottom: '2rem'
              }}
            >
              We are a passionate team committed to driving change through
              innovation and collaboration. Our platform is designed to empower
              individuals and organizations to unlock their true potential.
            </p>
          </div>

          {/* Right (image) */}
          <div className="relative">
            <img
              src="https://images.pexels.com/photos/723072/pexels-photo-723072.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Team collaboration"
              className="rounded-lg shadow-lg hover:scale-105 transition-transform duration-300 w-full"
              style={{
                width: '100%',
                borderRadius: '0.5rem',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                transition: 'transform 0.3s ease'
              }}
            />
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div 
        className="w-full bg-gray-100 py-8 sm:py-12"
        style={{
          width: '100%',
          backgroundColor: '#f3f4f6',
          padding: '3rem 0'
        }}
      >
        <h2 
          className="text-2xl sm:text-3xl font-bold text-gray-800 text-center mb-6 sm:mb-8 px-4"
          style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            color: '#1f2937',
            textAlign: 'center',
            marginBottom: '2rem',
            padding: '0 1rem'
          }}
        >
          Meet Our Team
        </h2>

        <div 
          className="max-w-6xl mx-auto px-4 sm:px-6"
          style={{
            maxWidth: '72rem',
            margin: '0 auto',
            padding: '0 1rem'
          }}
        >
          {/* Team members */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <img
              src="https://cdn-icons-png.flaticon.com/128/3135/3135715.png"
              alt="Team member"
              style={{
                width: '6rem',
                height: '6rem',
                borderRadius: '50%',
                margin: '0 auto 1rem auto'
              }}
            />
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Umang Ghimire
            </h3>
            <p style={{ fontSize: '1rem', color: '#6b7280' }}>CEO</p>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <img
              src="https://cdn-icons-png.flaticon.com/128/4140/4140037.png"
              alt="Team member"
              style={{
                width: '6rem',
                height: '6rem',
                borderRadius: '50%',
                margin: '0 auto 1rem auto'
              }}
            />
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Ronak Subedi
            </h3>
            <p style={{ fontSize: '1rem', color: '#6b7280' }}>CTO</p>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <img
              src="https://cdn-icons-png.flaticon.com/128/6997/6997662.png"
              alt="Team member"
              style={{
                width: '6rem',
                height: '6rem',
                borderRadius: '50%',
                margin: '0 auto 1rem auto'
              }}
            />
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Rabi Dahal
            </h3>
            <p style={{ fontSize: '1rem', color: '#6b7280' }}>Lead Designer</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default About
