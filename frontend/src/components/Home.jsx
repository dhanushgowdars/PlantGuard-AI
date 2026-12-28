import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaFlask, FaBookOpen, FaClock, FaShieldAlt, FaBolt, FaUsers, 
  FaUpload, FaMicroscope, FaClipboardList, FaLeaf 
} from 'react-icons/fa';
import './Home.css';
import heroImage from '../assets/hero-plant-image.jpg'; // Ensure this image is in /src

const Home = () => {
  return (
    <div className="home-page">
      {/* ===== Hero Section ===== */}
      <div className="hero-section-wrapper">
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-tag">
              <FaLeaf /> Powered by Advanced Deep Learning
            </div>
            <h1>AI-Powered Plant Disease Detection</h1>
            <p>
              Protect your crops with cutting-edge artificial intelligence. Detect diseases early, 
              get an AI estimate, and read treatment guidance for the predicted condition.
            </p>
            <div className="hero-buttons">
              <Link to="/detect" className="cta-button">Start Free Detection</Link>
              <Link to="/about" className="cta-button-secondary">Learn More</Link>
            </div>
            <div className="hero-stats">
              <div className="stat-item"><strong>38</strong><span>Model Classes</span></div>
              <div className="stat-item"><strong>14</strong><span>Crops Covered</span></div>
              <div className="stat-item"><strong>69</strong><span>Encyclopedia Entries</span></div>
            </div>
          </div>
          <div className="hero-image">
            <img src={heroImage} alt="Healthy green plant" />
          </div>
        </section>
      </div>

      {/* ===== Features Section (FULL DESCRIPTIONS RESTORED) ===== */}
      <section className="features-section">
        <h2>Why Choose PlantGuard AI?</h2>
        <p className="section-subtitle">Comprehensive plant disease management powered by state-of-the-art technology.</p>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: '#ecfdf5' }}><FaFlask color="#10b981" size={24} /></div>
            <h3>AI-Powered Detection</h3>
            <p>Our system utilizes advanced Convolutional Neural Networks (CNNs) trained on leaf images to suggest a likely disease from a single leaf photo.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: '#eff6ff' }}><FaBookOpen color="#3b82f6" size={24} /></div>
            <h3>Comprehensive Database</h3>
            <p>Gain access to a rich encyclopedia of plant diseases. Understand symptoms, prevention methods, and a variety of chemical and organic treatment options.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: '#fffbeb' }}><FaClock color="#f59e0b" size={24} /></div>
            <h3>Real-Time Analysis</h3>
            <p>Receive immediate, actionable results within seconds. Our platform provides confidence scores and severity indicators to help you make informed decisions quickly.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: '#ecfdf5' }}><FaShieldAlt color="#10b981" size={24} /></div>
            <h3>Preventive Care</h3>
            <p>Don't just react to diseases; prevent them. We provide personalized recommendations for disease prevention and best practices for ongoing crop protection.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: '#fef2f2' }}><FaBolt color="#ef4444" size={24} /></div>
            <h3>Lightweight Model</h3>
            <p>A compact MobileNetV2 classifier runs on CPU. Results are estimates and can be wrong, especially for photos unlike its training images.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: '#f0f9ff' }}><FaUsers color="#0ea5e9" size={24} /></div>
            <h3>Know When to Ask</h3>
            <p>Unsure results are marked as inconclusive. Confirm any diagnosis with a local agricultural expert before treating your crop.</p>
          </div>
        </div>
      </section>

      {/* ===== How It Works Section ===== */}
      <section className="how-it-works-section">
        <h2>How It Works</h2>
        <p className="section-subtitle">Three simple steps to protect your crops.</p>
        <div className="steps-grid">
          <div className="step-card"><div className="step-number">01</div><div className="step-content"><FaUpload className="step-icon" /><h3>Upload Image</h3><p>Take a clear photo of the affected plant leaf and upload it to our platform.</p></div></div>
          <div className="step-card"><div className="step-number">02</div><div className="step-content"><FaMicroscope className="step-icon" /><h3>AI Analysis</h3><p>Our deep learning models analyze the image and identify potential diseases.</p></div></div>
          <div className="step-card"><div className="step-number">03</div><div className="step-content"><FaClipboardList className="step-icon" /><h3>Get Results</h3><p>Receive a predicted condition, its typical severity, and treatment recommendations.</p></div></div>
        </div>
      </section>
      
      {/* ===== Encyclopedia Section ===== */}
      <section className="encyclopedia-section">
        <div className="encyclopedia-content">
          <h2>Explore the Disease Encyclopedia</h2>
          <p>A comprehensive, searchable database of common plant diseases, symptoms, and treatments. Empower yourself with knowledge to better protect your crops.</p>
          <Link to="/encyclopedia" className="cta-button">Browse Encyclopedia</Link>
        </div>
      </section>

      {/* ===== Call to Action Section ===== */}
      <section className="cta-section">
        <h2>Ready to Protect Your Crops?</h2>
        <p>Use PlantGuard AI as a first check on a suspicious leaf.</p>
        <Link to="/detect" className="cta-button-secondary">Start Free Detection Now</Link>
      </section>
    </div>
  );
};

export default Home;