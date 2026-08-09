import React from 'react';
import { LoadingState } from '@/components/shared/StateDisplays';
import styles from './loading.module.css';

export default function PlatformLoading() {
  return (
    <div className={styles.wrap}>
      <LoadingState message="Booting MINDSPACE module..." />
    </div>
  );
}