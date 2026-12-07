
import { Injectable, inject } from '@angular/core';
import {
  addDoc,
  collection,
  doc,
  Firestore,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { from, map, Observable } from 'rxjs';

import { FirebaseService } from './firebase.service';

export interface Prayer {
  id: string;
  text: string;
  name: string;
  for: string;
  category: string;
  createdAt: Date | null;
  prayedCount: number;
}

export interface NewPrayer {
  text: string;
  name: string;
  for: string;
  category: string;
}

@Injectable({
  providedIn: 'root',
})
export class PrayerService {
  private readonly firebase = inject(FirebaseService);

  private get db(): Firestore {
    if (!this.firebase.db) {
      throw new Error('Firestore is not available in this environment.');
    }

    return this.firebase.db;
  }

  getPrayers(): Observable<Prayer[]> {
    return new Observable<Prayer[]>((subscriber) => {
      const prayersCollection = collection(this.db, 'prayers');

      const prayersQuery = query(
        prayersCollection,
        where('status', '==', 'published'),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(
        prayersQuery,
        (snapshot) => {
          const prayers = snapshot.docs.map((document) => {
            const data = document.data();

            return {
              id: document.id,
              text: data['text'] as string,
              name: data['name'] as string,
              for: data['for'] as string,
              category: data['category'] as string,
              createdAt: data['createdAt']?.toDate() ?? null,
              prayedCount: Number(data['prayedCount'] ?? 0),
            };
          });

          subscriber.next(prayers);
        },
        (error) => subscriber.error(error)
      );

      return unsubscribe;
    });
  }

  createPrayer(prayer: NewPrayer): Observable<void> {
    const prayersCollection = collection(this.db, 'prayers');

    return from(
      addDoc(prayersCollection, {
        text: prayer.text.trim(),
        name: prayer.name.trim() || 'Anonymous',
        for: prayer.for.trim(),
        category: prayer.category,
        createdAt: serverTimestamp(),
        status: 'pending',
      })
    ).pipe(map(() => undefined));
  }

  incrementPrayerCount(prayerId: string): Observable<void> {
    const prayerDocument = doc(this.db, 'prayers', prayerId);

    return from(
      updateDoc(prayerDocument, {
        prayedCount: increment(1),
      })
    ).pipe(map(() => undefined));
  }
}
