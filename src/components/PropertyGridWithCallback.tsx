'use client';

import React, { useState } from 'react';
import PropertyCard from '@/components/PropertyCard';
import CallbackModal from '@/components/CallbackModal';
import type { PublicProperty } from '@/lib/marketplace-queries';

export default function PropertyGridWithCallback({
  properties,
  emptyTitle = 'No approved Bhadohi properties match right now',
  emptySubtitle = 'Check back soon or adjust your filters. Property owners in Bhadohi can list properties free of charge.',
}: {
  properties: PublicProperty[];
  emptyTitle?: string;
  emptySubtitle?: string;
}) {
  const [callbackTarget, setCallbackTarget] = useState<PublicProperty | null>(null);

  if (!properties || properties.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
        <h3 className="text-lg font-bold text-[#123B68] mb-2">{emptyTitle}</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {properties.map((prop) => (
          <PropertyCard
            key={prop.id}
            property={prop}
            onRequestCallback={(p) => setCallbackTarget(p)}
          />
        ))}
      </div>

      <CallbackModal
        isOpen={Boolean(callbackTarget)}
        onClose={() => setCallbackTarget(null)}
        property={callbackTarget}
      />
    </>
  );
}
