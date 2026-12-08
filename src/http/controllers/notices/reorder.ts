import { getAppContext } from '@/http/utils/getAppContext';
import { useReorderNoticesSchema } from '@/schemas/use-notice-schema';
import { makeReorderNoticesUseCase } from '@/use-cases/factories/notices/make-reorder-notices-use-case';

export const reorderNotices: ControllerFn = async (c) => {
  const { t, inputs } = getAppContext(c);

  const validationSchema = useReorderNoticesSchema(t);
  const { orderedIds } = validationSchema.parse(inputs);

  const reorderUseCase = makeReorderNoticesUseCase(c);
  await reorderUseCase.execute(orderedIds);

  return c.json({ message: 'Reordered' });
};
