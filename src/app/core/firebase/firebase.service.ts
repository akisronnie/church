
import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';

import {
  FirebaseApp,
  getApp,
  getApps,
  initializeApp
} from 'firebase/app';

import {
  Firestore,
  getFirestore
} from 'firebase/firestore';

import { firebaseConfig } from './firebase.config';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  readonly app: FirebaseApp | null;
  readonly db: Firestore | null;

  constructor() {
    const platformId = inject(PLATFORM_ID);

    if (isPlatformBrowser(platformId)) {
      this.app = getApps().length
        ? getApp()
        : initializeApp(firebaseConfig);

      this.db = getFirestore(this.app);
    } else {
      this.app = null;
      this.db = null;
    }
  }
}
