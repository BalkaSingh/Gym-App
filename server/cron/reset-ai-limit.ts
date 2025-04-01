import User from '../models/user';

export default async function resetAILimit() {
    try {
        console.log('Running daily AI request limit reset');
        await User.updateMany({}, { aiRequestsLeft: 2 });
        console.log('Reset completed successfully');
    } catch (error) {
        console.error('Error resetting AI request limits:', error);
    }
};
