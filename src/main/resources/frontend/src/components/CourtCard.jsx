import React from 'react';
import { Link } from 'react-router-dom';

const CourtCard = ({ court }) => {
    return (
        <div className="court-card">
            <div className="court-image">
                <img src={court.imageUrl ? `http://localhost:8080${court.imageUrl}` : 'https://placehold.co/600x400?text=No+Image'} alt={court.name} />
                <div className="court-price">${court.pricePerHour}/hr</div>
            </div>
            <div className="court-details">
                <h3>{court.name}</h3>
                <p className="surface-type">{court.surfaceType}</p>
                <Link to={`/courts/${court.id}`} className="view-btn">View Details</Link>
            </div>
        </div>
    );
};

export default CourtCard;
