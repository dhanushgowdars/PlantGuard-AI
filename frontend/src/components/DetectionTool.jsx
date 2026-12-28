import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
// Import necessary icons
import { 
  FaExclamationCircle, 
  FaShieldAlt, 
  FaFlask, 
  FaSeedling, 
  FaLeaf, 
  FaUpload, 
  FaRedo, 
  FaCheckCircle 
} from 'react-icons/fa';
import './DetectionTool.css'; 
import {
  API_BASE_URL,
  ACCEPTED_TYPES,
  MAX_UPLOAD_MB,
  FALLBACK_CONFIDENCE_THRESHOLD,
  REQUEST_TIMEOUT_MS,
} from '../config';
import { getErrorMessage } from '../apiErrors';

const createReportMeta = () => {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  return {
    date: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    id: `PG-${stamp}-${Math.floor(100 + Math.random() * 900)}`,
  };
};

const DetectionTool = () => {
  // --- State variables ---
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("Analyzing Plant...");
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [reportMeta, setReportMeta] = useState(null);
  // Lets a response that arrives after a reset or a new file be ignored.
  const requestId = useRef(0);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  // --- Dynamic Loading Text Effect ---
  useEffect(() => {
    let interval;
    if (isLoading) {
      const steps = ["Analyzing Plant...", "Running AI Model...", "Generating Recommendation..."];
      let stepIndex = 0;
      interval = setInterval(() => {
        stepIndex = (stepIndex + 1) % steps.length;
        setLoadingText(steps[stepIndex]);
      }, 1200); 
    } else {
      setLoadingText("Analyzing Plant...");
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // --- Functions ---
  const processFile = (file) => {
    if (!file) return;
    let problem = null;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      problem = 'Invalid file type. Please upload a JPG, PNG, WEBP or BMP image.';
    } else if (file.size === 0) {
      problem = 'This file is empty. Please choose another image.';
    } else if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      problem = `This file is too large. The limit is ${MAX_UPLOAD_MB} MB.`;
    }

    requestId.current += 1;
    setIsLoading(false);
    setPredictionResult(null);
    setError(problem);
    setSelectedFile(problem ? null : file);
    setPreview(problem ? null : URL.createObjectURL(file));
  };

  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      processFile(event.target.files[0]);
    }
  };

  const handleDragOver = (event) => { event.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (event) => { event.preventDefault(); setIsDragging(false); };
  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      processFile(event.dataTransfer.files[0]);
    }
  };

  const handleAnalyzeClick = async () => {
    if (!selectedFile) {
      setError('Please choose an image first.');
      return;
    }
    const currentRequest = (requestId.current += 1);
    setIsLoading(true);
    setError(null);
    setPredictionResult(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post(`${API_BASE_URL}/predict`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: REQUEST_TIMEOUT_MS,
      });
      if (currentRequest !== requestId.current) return;

      const result = response.data;
      if (typeof result?.prediction !== 'string' || Number.isNaN(parseFloat(result.confidence))) {
        setError('The server sent an unexpected response. Please try again.');
        return;
      }
      setReportMeta(createReportMeta());
      setPredictionResult(result);
    } catch (err) {
      if (currentRequest !== requestId.current) return;
      console.error('Error during prediction:', err);
      setError(getErrorMessage(err));
    } finally {
      if (currentRequest === requestId.current) setIsLoading(false);
    }
  };

  const handleReset = () => {
    requestId.current += 1;
    setIsLoading(false);
    setSelectedFile(null);
    setPreview(null);
    setPredictionResult(null);
    setError(null);
    const fileInput = document.getElementById('file-upload');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const handleDownload = () => {
    window.print();
  };

  const getSeverityClass = (severity = '') => {
    switch (severity.toLowerCase()) {
      case 'high': return 'severity-high';
      case 'medium': return 'severity-medium';
      case 'low': return 'severity-low';
      default: return 'severity-medium'; // Fallback
    }
  };

  // Helper to nicely format prediction names
  const formatPredictionName = (rawName) => {
    const parts = rawName.split('___');
    if (parts.length === 2) {
      return {
        crop: parts[0].replace(/_/g, ' ').trim(),
        disease: parts[1] === 'healthy' ? 'Healthy' : parts[1].replace(/_/g, ' ').trim()
      };
    }
    return { crop: 'Plant', disease: rawName.replace(/_/g, ' ') };
  };

  const isLowConfidence =
    predictionResult &&
    (predictionResult.low_confidence ??
      parseFloat(predictionResult.confidence) < FALLBACK_CONFIDENCE_THRESHOLD);

  return (
    <div className="container dt-container">
      <h1 className="page-header">Plant Disease Detection</h1>
      <p className="section-subtitle">
        Upload a clear image of a single plant leaf for an AI-powered estimate.
        It only recognises leaves from 14 crops, and will still guess a disease for other images.
      </p>

      {/* ===== Upload Card ===== */}
      <div className="card upload-card">
         <h2>Upload Plant Image</h2>
         <label
           htmlFor="file-upload"
           className={`upload-area ${isDragging ? 'dragging' : ''}`}
           onDragOver={handleDragOver}
           onDragLeave={handleDragLeave}
           onDrop={handleDrop}
         >
           {preview ? (
             <img src={preview} alt="Selected Plant" className="image-preview" />
           ) : (
             <div className="upload-placeholder">
               <FaUpload size={40} color="#cbd5e1" />
               <p>Drag & drop your image here, or <strong>click to upload</strong></p>
               <p className="upload-hint">JPG, PNG, WEBP or BMP, up to {MAX_UPLOAD_MB} MB</p>
               <input id="file-upload" type="file" onChange={handleFileChange} accept={ACCEPTED_TYPES.join(',')} className="file-input"/>
             </div>
           )}
         </label>

         {!predictionResult && !isLoading && (selectedFile || !error) && (
           <button onClick={handleAnalyzeClick} disabled={!selectedFile} className="cta-button analyze-button">
             {error ? 'Try Again' : 'Analyze Image'}
           </button>
         )}
         {(isLoading || predictionResult || error) && (
            <button onClick={handleReset} className="cta-button reset-button">
              <FaRedo /> Upload New Image
            </button>
         )}
      </div>

      {/* ===== Results Card ===== */}
      {(isLoading || predictionResult || error) && (
          <div className="card results-card">
            
            {isLoading && (
              <div className="loading-container" role="status">
                <div className="loader"></div>
                <p className="loading-text">{loadingText}</p>
                <p className="loading-hint">The first request can take up to a minute while the server wakes up.</p>
              </div>
            )}
            
            {error && !isLoading && <p className="error-message" role="alert">{error}</p>}

            {isLowConfidence && !isLoading && (() => {
              const { crop, disease } = formatPredictionName(predictionResult.prediction);
              return (
                <div className="low-confidence" role="alert">
                  <h3><FaExclamationCircle /> Inconclusive result</h3>
                  <p>The model is not confident enough to report a result for this image.</p>
                  <p>
                    Closest match: <strong>{crop}, {disease}</strong> ({predictionResult.confidence}).
                    Do not treat a plant based on this.
                  </p>
                  <p>Try a sharp, well-lit photo of one leaf against a plain background.</p>
                </div>
              );
            })()}

            {predictionResult && !isLowConfidence && !isLoading && (() => {
              const { crop, disease } = formatPredictionName(predictionResult.prediction);
              const confNum = parseFloat(predictionResult.confidence);
              const confLabel = confNum >= 90 ? "High model score" : (confNum >= 70 ? "Moderate model score" : "Low model score");
              const isHealthy = disease === 'Healthy';
              const severity = isHealthy ? null : predictionResult.details?.severity;

              return (
                <div className="results-content">
                  
                  {/* Document Header (Logo & Meta) */}
                  <div className="report-header">
                    <div className="brand-logo">
                      <FaLeaf className="brand-icon" />
                      <h2>PlantGuard AI</h2>
                    </div>
                    <div className="report-meta-header">
                      <span><strong>Report ID:</strong> {reportMeta.id}</span>
                      <span><strong>Date:</strong> {reportMeta.date}</span>
                    </div>
                  </div>

                  <h2 className="report-title">AI Prediction Report</h2>
                  <hr className="section-divider" />

                  {/* Top Section: Image & Stats */}
                  <div className="diagnosis-top-section">
                    <div className="diagnosis-image-container">
                      <p className="column-label">Uploaded Image</p>
                      <img src={preview} alt="Analyzed Plant" className="diagnosis-image" />
                    </div>

                    <div className="diagnosis-stats">
                      <p className="column-label">AI Prediction</p>
                      <h3 className="detected-title">
                        <FaCheckCircle className="success-icon" />{' '}
                        {isHealthy ? 'No Disease Detected' : 'Possible Disease Identified'}
                      </h3>
                      <div className="disease-names">
                        <span className="crop-name">{crop}</span>
                        <span className="disease-name">{disease}</span>
                      </div>

                      <div className="confidence-wrapper">
                        <p>Model Confidence</p>
                        <h4 className="confidence-score">{predictionResult.confidence}</h4>
                        <div className="confidence-bar">
                          <div className="confidence-level" style={{ width: predictionResult.confidence }}></div>
                        </div>
                        <p className="confidence-label">{confLabel}</p>
                      </div>

                      <div className="meta-grid">
                        <div className="meta-item">
                          <p>Severity</p>
                          {severity ? (
                             <span className={`severity-tag ${getSeverityClass(severity)}`}>
                               {severity}
                             </span>
                          ) : <span className="meta-value">{isHealthy ? 'Not applicable' : 'Unknown'}</span>}
                        </div>
                        <div className="meta-item">
                          <p>Result Type</p>
                          <span className="meta-value">Model estimate</span>
                        </div>
                        <div className="meta-item">
                          <p>Generated By</p>
                          <span className="meta-value">PlantGuard AI</span>
                        </div>
                        <div className="meta-item">
                          <p>Version</p>
                          <span className="meta-value">v2.0</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <hr className="section-divider" />

                  {/* Summary Table & Overview Card */}
                  <div className="overview-container">
                    <div className="summary-table-wrapper">
                      <table className="summary-table">
                        <tbody>
                          <tr><td>Prediction</td><td>{crop} {disease}</td></tr>
                          <tr><td>Confidence</td><td>{predictionResult.confidence}</td></tr>
                          <tr><td>Severity</td><td>{severity || (isHealthy ? 'Not applicable' : 'Unknown')}</td></tr>
                          {predictionResult.details?.category && (
                            <tr><td>Category</td><td>{predictionResult.details.category}</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="details-section description-card">
                      <h4><FaLeaf /> Disease Overview</h4>
                      <p>{predictionResult.details?.description || "No description available for this specific disease."}</p>
                    </div>
                  </div>

                  <hr className="section-divider" />

                  {/* Details Grid */}
                  <div className="details-grid">
                      <div className="details-section precaution-card">
                        <h4><FaShieldAlt /> Precautions</h4>
                        <ul>
                          {predictionResult.details?.precautions?.length > 0 ?
                            predictionResult.details.precautions.map((item, index) => (
                              <li key={index}>
                                <FaExclamationCircle className="list-icon precaution-icon" />
                                <span>{item}</span>
                              </li>
                            )) : <li>No specific precautions listed.</li>}
                        </ul>
                      </div>

                      <div className="details-section risk-card">
                        <h4><FaExclamationCircle /> Risk Factors</h4>
                        <ul>
                          {predictionResult.details?.risk_factors?.length > 0 ?
                            predictionResult.details.risk_factors.map((item, index) => (
                               <li key={index}>
                                 <FaExclamationCircle className="list-icon risk-icon" />
                                 <span>{item}</span>
                               </li>
                            )) : <li>No specific risk factors listed.</li>}
                        </ul>
                      </div>

                      <div className="details-section chemical-card">
                        <h4><FaFlask /> Chemical Treatments</h4>
                        <ul>
                          {predictionResult.details?.treatment?.chemical?.length > 0 ?
                            predictionResult.details.treatment.chemical.map((item, index) => (
                               <li key={index}>
                                  <FaFlask className="list-icon chemical-icon" />
                                  <span>{item}</span>
                                </li>
                            )) : <li>No chemical treatments recommended.</li>}
                        </ul>
                      </div>

                      <div className="details-section organic-card">
                        <h4><FaSeedling /> Organic Remedies</h4>
                        <ul>
                          {predictionResult.details?.treatment?.organic?.length > 0 ?
                            predictionResult.details.treatment.organic.map((item, index) => (
                               <li key={index}>
                                 <FaSeedling className="list-icon organic-icon" />
                                 <span>{item}</span>
                               </li>
                            )) : <li>No specific organic remedies recommended.</li>}
                        </ul>
                      </div>
                  </div>

                  {/* Document Footer (Print & Web) */}
                  <div className="document-footer">
                    <p><strong>Generated by PlantGuard AI</strong></p>
                    <p>This report is for informational purposes only and does not replace professional agricultural advice.</p>
                    <p>Generated on: {reportMeta.date}</p>
                  </div>

                  {/* Action Buttons (Hidden on Print) */}
                  <div className="action-buttons">
                    <button className="cta-button download-button" onClick={handleDownload}>
                      📄 Print / Save as PDF
                    </button>
                    <button className="cta-button analyze-another-button" onClick={handleReset}>
                      <FaRedo /> Analyze Another Image
                    </button>
                  </div>

                </div>
              );
            })()}
          </div>
      )}
    </div>
  );
};

export default DetectionTool;