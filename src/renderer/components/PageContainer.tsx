import React from 'react';

type PageContainerProps = {
  children: React.ReactNode;
};

export const PageContainer = ({ children }: PageContainerProps): React.JSX.Element => (
  <section className="px-8 pb-32 pt-6 lg:px-10">{children}</section>
);
