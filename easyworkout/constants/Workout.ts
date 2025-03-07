export type User = {
    _id: string;
    username: string;
    imageUrl?: string;
    email?: string;
    favoriteWorkouts?: Workout[];
};
  
export type Workout = {
    _id: string;
    name: string;
    description?: string;
    exercises: {
        exercise:{ 
            _id: string;
            title: string;
            description: string;
            type: string;
            bodyPart: string;
            equipment: string;
            level: string;
        };
        sets: number;
        reps: number;
        weight?: number;
    }[];
    user: User; // Full user object
    isPublic: boolean;
    favoritesCount: number;
};
