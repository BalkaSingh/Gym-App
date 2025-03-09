export type Workout = {
    _id: string;
    name: string;
    description: string;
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
    user: string;
    isPublic: boolean;
};
