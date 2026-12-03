import { CANONICAL_SEED_QUIZZES } from '@ai-gurukul/types';
import { QuizModel } from '../models/quiz.model.js';

export { CANONICAL_SEED_QUIZZES };

export async function seedCanonicalQuizzes(
  quizModel: import('mongoose').Model<any> = QuizModel
): Promise<number> {
  const canonicalTitles = CANONICAL_SEED_QUIZZES.map((q) => q.title);

  // Remove any old or stale non-dynamic quizzes so no old questions remain mixed in
  await quizModel
    .deleteMany({
      isDynamic: { $ne: true },
      title: { $nin: canonicalTitles },
    })
    .exec();

  let seededCount = 0;
  for (const q of CANONICAL_SEED_QUIZZES) {
    const sharedPayload = { ...q, isShared: true };
    const existingDocs = await quizModel
      .find({ title: q.title, isDynamic: { $ne: true } })
      .exec();

    // Remove accidental duplicate entries for the same canonical title
    if (existingDocs.length > 1) {
      const duplicateIds = existingDocs.slice(1).map((doc: any) => doc._id);
      await quizModel.deleteMany({ _id: { $in: duplicateIds } }).exec();
    }

    if (existingDocs.length === 0) {
      await quizModel.create(sharedPayload);
      seededCount++;
    } else {
      await quizModel
        .findByIdAndUpdate(existingDocs[0]._id, { $set: sharedPayload }, { new: true })
        .exec();
    }
  }
  return seededCount;
}
