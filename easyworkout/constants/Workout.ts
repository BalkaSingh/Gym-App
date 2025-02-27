export type Workout = {
    _id: string;
    name: string;
    exercises: {
        exercise: {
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
    user: {
        _id: string;
        username: string;
        email: string;
        imageUrl?: string;
    };
    isPublic: boolean;
};
