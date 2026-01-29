# Редактор параметров

## Как запустить

```bash
# Установить зависимости
npm i

# Запустить тесты
npm test

# Запустить приложение (dev-сервер)
npm run dev
```

# Редактор параметров

React (TypeScript) компонент для редактирования структуры `Model` на основе списка `params` и начального `model`.

## Особенности

- ✅ Поддержка текстовых параметров (`type: 'string'`, `Input`)
- ✅ Расширяемая архитектура (легко добавить новые типы параметров)
- ✅ Все параметры видны сразу и доступны для редактирования
- ✅ Метод `getModel()` возвращает полную структуру `Model` со всеми значениями
- ✅ Полное покрытие unit-тестами

## Установка и запуск

```bash
# Установка зависимостей
npm i

# Запуск тестов
npm test

# Запуск dev-сервера
npm run dev
```

## Структура проекта

```
src/
  ├── ParamEditor.tsx      # Основной компонент редактора (все типы и компоненты в одном файле)
  ├── ParamEditor.test.tsx # Unit-тесты
  ├── App.tsx              # Пример использования
  ├── main.tsx             # Точка входа
  └── index.css            # Стили
```

## Использование

```tsx
import { ParamEditor, ParamEditorRef, Param, Model } from './ParamEditor';
import { useRef } from 'react';

const params: Param[] = [
  { id: 1, name: 'Назначение', type: 'string' },
  { id: 2, name: 'Длина', type: 'string' },
];

const model: Model = {
  paramValues: [
    { paramId: 1, value: 'повседневное' },
  ],
};

function MyComponent() {
  const editorRef = useRef<ParamEditorRef>(null);

  const handleSave = () => {
    const updatedModel = editorRef.current?.getModel();
    console.log(updatedModel);
  };

  return (
    <>
      <ParamEditor ref={editorRef} params={params} model={model} />
      <button onClick={handleSave}>Сохранить</button>
    </>
  );
}
```

## Типы данных

```typescript
interface Param {
  id: number;
  name: string;
  type: 'string';
}

interface ParamValue {
  paramId: number;
  value: string;
}

interface Model {
  paramValues: ParamValue[];
}
```

## Расширение архитектуры

Для добавления нового типа параметра:

1. Добавьте новый тип в `ParamType`:
```typescript
export type ParamType = 'string' | 'number' | 'date';
```

2. Добавьте компонент в реестр `ParamComponentRegistry`:
```typescript
const ParamComponentRegistry: Record<ParamType, Record<ParamComponent, React.FC<ParamInputProps>>> = {
  string: { Input: StringInput },
  number: { Input: NumberInput },
  date: { Input: DateInput },
};
```

## Тесты

Проект включает полное покрытие unit-тестами:

- ✅ Отображение полей по `params`
- ✅ Корректная инициализация из `model.paramValues`
- ✅ Корректный результат `getModel()` после изменений

### Запуск тестов

```bash
npm test
```

### Результаты тестов

```
✓ src/ParamEditor.test.tsx  (15 tests) 1744ms

 Test Files  1 passed (1)
      Tests  15 passed (15)

✓ Отображение полей по params
  ✓ должен отображать все параметры из списка params
  ✓ должен отображать input для каждого параметра
  ✓ должен отображать правильные label для каждого input

✓ Корректная инициализация из model.paramValues
  ✓ должен инициализировать значения из model.paramValues
  ✓ должен инициализировать пустым значением параметры, отсутствующие в model.paramValues
  ✓ должен корректно обрабатывать пустую модель
  ✓ должен игнорировать значения из model.paramValues для несуществующих параметров

✓ Корректный результат getModel() после изменений
  ✓ должен возвращать полную структуру Model через getModel()
  ✓ должен возвращать все параметры в getModel(), включая пустые
  ✓ должен возвращать актуальные значения после изменения
  ✓ должен возвращать все измененные значения корректно
  ✓ должен обновлять getModel() при изменении значения
  ✓ должен сохранять порядок параметров в getModel()

✓ Дополнительные тесты
  ✓ должен корректно обрабатывать пустой массив params
  ✓ должен корректно работать с одним параметром
```

## Технологии

- React 18
- TypeScript
- Vite
- Vitest
- React Testing Library
