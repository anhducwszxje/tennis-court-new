import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import courtService from '../services/courtService';

const CourtDetailPage = () => {
    const { id } = useParams();
    const [court, setCourt] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourt = async () => {
            try {
                const data = await courtService.getCourtById(id);
                setCourt(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchCourt();
    }, [id]);

    if (loading) return <div className="loading">Loading...</div>;
    if (!court) return <div className="error">Court not found</div>;

    return (
        <div className="court-detail-page">
            <Link to="/" className="back-link">← Back to Courts</Link>
            <div className="detail-container">
                <div className="detail-image">
                    <img src={court.imageUrl ? `http://localhost:8080${court.imageUrl}` : 'https://placehold.co/800x600?text=No+Image'} alt={court.name} />
                </div>
                <div className="detail-content">
                    <h1>{court.name}</h1>
                    <div className="badges">
                        <span className="badge surface">{court.surfaceType}</span>
                        <span className={`badge status ${court.isActive ? 'active' : 'inactive'}`}>
                            {court.isActive ? 'Available' : 'Maintenance'}
                        </span>
                    </div>
                    <p className="price">${court.pricePerHour} <span className="per-hour">/ hour</span></p>
                    <p className="address">{court.address}</p>
                    <div className="description">
                        <h3>Description</h3>
                        <p>{court.description}</p>
                    </div>
                    <button className="book-btn">Book This Court</button>
                </div>
            </div>
        </div>
    );
};

export default CourtDetailPage;
