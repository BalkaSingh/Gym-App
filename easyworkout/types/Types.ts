// This file contains the common types used in the application.
export type User = {
    _id: string;
    username: string;
    imageUrl?: string;
    email?: string;
    favoriteWorkouts?: Workout[];
    aiRequestsLeft: number | 2;
};

export type Exercise = {
    _id: string;
    title: string;
    description: string;
    type: string;
    bodyPart:string;
    equipment: string;
    level: string;
}
  
export type Workout = {
    _id: string;
    name: string;
    description?: string;
    exercises: {
        exercise: Exercise;
        sets: number;
        reps: number;
        weight?: number;
    }[];
    user: User; // Full user object
    isPublic: boolean;
    favoritesCount: number;
};

export type WorkoutLog = {
    _id: string;
    user: User;
    workout: Workout;
    completedOn: Date;
}