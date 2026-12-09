import React from 'react';
import { matchCategoryBucket } from '../../services/propertyMapper';
import FlatCard from './FlatCard';
import VillaCard from './VillaCard';
import CommercialCard from './CommercialCard';
import PlotCard from './PlotCard';

export const PropertyCard = ({ property, className = '' }) => {
  if (!property) return null;

  switch (matchCategoryBucket(property.category)) {
    case 'villas':
      return <VillaCard villa={property} className={className} />;
    case 'commercial':
      return <CommercialCard commercial={property} className={className} />;
    case 'plots':
      return <PlotCard plot={property} className={className} />;
    case 'flats':
    default:
      return <FlatCard flat={property} className={className} />;
  }
};

export default PropertyCard;
