import type { Language } from './analysisSchema';

export interface ProblemCase {
  name: string;
  input: string;
  expectedOutput: string;
}

export interface DsaProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium';
  statement: string;
  constraints: string[];
  time: string;
  space: string;
  explanation: string;
  steps: string[];
  edgeCases: string[];
  solutions: Record<Language, string>;
  cases: ProblemCase[];
}

export const problems: DsaProblem[] = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    statement: 'Given an array of integers and a target, print the indices of two different elements whose values add to the target. Exactly one answer exists. Input: n, then n integers, then target. Output: the two zero-based indices.',
    constraints: ['2 <= n <= 100,000', '-1,000,000,000 <= nums[i], target <= 1,000,000,000', 'The answer uses two distinct indices.'],
    time: 'O(n)',
    space: 'O(n)',
    explanation: 'As each number is visited, look for the value needed to reach the target among numbers already seen. Store each visited value with its index. This finds a pair in one pass.',
    steps: [
      'Start with an empty map from number to its earlier index.',
      'For each number x at index i, calculate target - x.',
      'If the needed value is already in the map, print its index and i.',
      'Otherwise store x and i, then continue.',
    ],
    edgeCases: ['Negative values and a negative target', 'A pair involving the first or last element', 'Repeated values, where the two indices must still differ', 'Values near the stated bounds'],
    solutions: {
      python: `import sys

data = list(map(int, sys.stdin.buffer.read().split()))
n = data[0]
nums = data[1:1 + n]
target = data[1 + n]
seen = {}

for i, value in enumerate(nums):
    needed = target - value
    if needed in seen:
        print(seen[needed], i)
        break
    seen[value] = i`,
      cpp: `#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> nums(n);
    for (auto& value : nums) cin >> value;
    long long target;
    cin >> target;

    unordered_map<long long, int> seen;
    for (int i = 0; i < n; ++i) {
        long long needed = target - nums[i];
        if (seen.count(needed)) {
            cout << seen[needed] << ' ' << i << '\\n';
            return 0;
        }
        seen[nums[i]] = i;
    }
}`,
      java: `import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        long[] nums = new long[n];
        for (int i = 0; i < n; i++) nums[i] = in.nextLong();
        long target = in.nextLong();

        Map<Long, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            long needed = target - nums[i];
            if (seen.containsKey(needed)) {
                System.out.println(seen.get(needed) + " " + i);
                return;
            }
            seen.put(nums[i], i);
        }
    }
}`,
    },
    cases: [
      { name: 'Typical pair', input: '4\n2 7 11 15\n9\n', expectedOutput: '0 1' },
      { name: 'Negative values', input: '4\n-3 4 3 90\n0\n', expectedOutput: '0 2' },
      { name: 'Repeated value uses distinct indices', input: '2\n3 3\n6\n', expectedOutput: '0 1' },
      { name: 'Pair at the end', input: '5\n1 2 3 8 12\n20\n', expectedOutput: '3 4' },
    ],
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    statement: 'Given a string containing only (, ), {, }, [ and ], determine whether every opening bracket is closed by the same type in the correct order. Input is one line; an empty line is valid. Print true or false.',
    constraints: ['0 <= string length <= 100,000', 'Only the six bracket characters are present.'],
    time: 'O(n)',
    space: 'O(n)',
    explanation: 'A stack remembers opening brackets that still need a matching close. A closing bracket must match the most recent unmatched opening bracket.',
    steps: [
      'Create an empty stack.',
      'Push each opening bracket.',
      'For a closing bracket, fail if the stack is empty or its top has a different type.',
      'At the end, the string is valid only if the stack is empty.',
    ],
    edgeCases: ['Empty string', 'One unmatched opening or closing bracket', 'Correct characters in the wrong nesting order', 'Several adjacent valid pairs'],
    solutions: {
      python: `import sys

s = sys.stdin.readline().rstrip('\\n')
pairs = {')': '(', ']': '[', '}': '{'}
stack = []
valid = True

for char in s:
    if char in '([{':
        stack.append(char)
    elif not stack or stack.pop() != pairs[char]:
        valid = False
        break

print('true' if valid and not stack else 'false')`,
      cpp: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    stack<char> pending;
    bool valid = true;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            pending.push(c);
        } else {
            if (pending.empty()) { valid = false; break; }
            char open = pending.top();
            pending.pop();
            if ((c == ')' && open != '(') ||
                (c == ']' && open != '[') ||
                (c == '}' && open != '{')) {
                valid = false;
                break;
            }
        }
    }
    cout << (valid && pending.empty() ? "true" : "false") << '\\n';
}`,
      java: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String s = in.hasNextLine() ? in.nextLine() : "";
        Deque<Character> stack = new ArrayDeque<>();
        boolean valid = true;
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) { valid = false; break; }
                char open = stack.pop();
                if ((c == ')' && open != '(') ||
                    (c == ']' && open != '[') ||
                    (c == '}' && open != '{')) {
                    valid = false;
                    break;
                }
            }
        }
        System.out.println(valid && stack.isEmpty() ? "true" : "false");
    }
}`,
    },
    cases: [
      { name: 'Nested valid pairs', input: '({[]})\n', expectedOutput: 'true' },
      { name: 'Wrong nesting order', input: '([)]\n', expectedOutput: 'false' },
      { name: 'Empty string', input: '\n', expectedOutput: 'true' },
      { name: 'Closing bracket without an opener', input: ')\n', expectedOutput: 'false' },
      { name: 'Unclosed opener', input: "{[(\n", expectedOutput: 'false' },
    ],
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    statement: 'Given a sorted, non-decreasing array and a target, print the first (leftmost) index containing the target, or -1 if it is absent. Input: n, n integers, then target.',
    constraints: ['0 <= n <= 1,000,000', 'The array is sorted in non-decreasing order.', '-1,000,000,000 <= nums[i], target <= 1,000,000,000'],
    time: 'O(log n)',
    space: 'O(1)',
    explanation: 'The sorted order lets us discard half the remaining search range after each comparison. Continuing left after a match ensures duplicates return the first index.',
    steps: [
      'Set left to 0 and right to the array length.',
      'Inspect the middle element of the half-open range [left, right).',
      'If it is smaller than the target, move left past the middle; otherwise move right to the middle.',
      'When the range is empty, left is the first matching position; check it is in range and equal to the target.',
    ],
    edgeCases: ['Empty array', 'One-element array', 'Target below or above every element', 'Target appears more than once'],
    solutions: {
      python: `import sys

data = list(map(int, sys.stdin.buffer.read().split()))
n = data[0]
nums = data[1:1 + n]
target = data[1 + n]
left, right = 0, n

while left < right:
    middle = left + (right - left) // 2
    if nums[middle] < target:
        left = middle + 1
    else:
        right = middle

print(left if left < n and nums[left] == target else -1)`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> nums(n);
    for (auto& value : nums) cin >> value;
    long long target;
    cin >> target;

    int left = 0, right = n;
    while (left < right) {
        int middle = left + (right - left) / 2;
        if (nums[middle] < target) left = middle + 1;
        else right = middle;
    }
    cout << (left < n && nums[left] == target ? left : -1) << '\\n';
}`,
      java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        long[] nums = new long[n];
        for (int i = 0; i < n; i++) nums[i] = in.nextLong();
        long target = in.nextLong();

        int left = 0, right = n;
        while (left < right) {
            int middle = left + (right - left) / 2;
            if (nums[middle] < target) left = middle + 1;
            else right = middle;
        }
        System.out.println(left < n && nums[left] == target ? left : -1);
    }
}`,
    },
    cases: [
      { name: 'Middle element', input: '5\n1 3 5 7 9\n5\n', expectedOutput: '2' },
      { name: 'Duplicate target returns first index', input: '6\n1 2 2 2 4 8\n2\n', expectedOutput: '1' },
      { name: 'Missing target', input: '4\n2 4 6 8\n5\n', expectedOutput: '-1' },
      { name: 'Empty array', input: '0\n5\n', expectedOutput: '-1' },
      { name: 'Single element', input: '1\n-7\n-7\n', expectedOutput: '0' },
    ],
  },
  {
    id: 'maximum-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    statement: 'Given a non-empty array of integers, find the largest sum of any contiguous, non-empty subarray. Input: n followed by n integers. Print the maximum sum.',
    constraints: ['1 <= n <= 1,000,000', '-10,000 <= nums[i] <= 10,000'],
    time: 'O(n)',
    space: 'O(1)',
    explanation: 'At each value, either extend the best subarray ending at the previous position or start a new subarray here. Keep the best sum seen overall.',
    steps: [
      'Initialize the current and overall best sums from the first value.',
      'For each next value, compare starting a new subarray with extending the current one.',
      'Update the overall best whenever the current sum improves it.',
      'Return the overall best, including when every value is negative.',
    ],
    edgeCases: ['One element', 'All values are negative', 'All values are positive', 'Best range begins or ends at an array boundary'],
    solutions: {
      python: `import sys

data = list(map(int, sys.stdin.buffer.read().split()))
n = data[0]
nums = data[1:1 + n]
current = best = nums[0]

for value in nums[1:]:
    current = max(value, current + value)
    best = max(best, current)

print(best)`,
      cpp: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> nums(n);
    for (auto& value : nums) cin >> value;
    long long current = nums[0], best = nums[0];
    for (int i = 1; i < n; ++i) {
        current = max(nums[i], current + nums[i]);
        best = max(best, current);
    }
    cout << best << '\\n';
}`,
      java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        long first = in.nextLong();
        long current = first, best = first;
        for (int i = 1; i < n; i++) {
            long value = in.nextLong();
            current = Math.max(value, current + value);
            best = Math.max(best, current);
        }
        System.out.println(best);
    }
}`,
    },
    cases: [
      { name: 'Mixed positive and negative', input: '9\n-2 1 -3 4 -1 2 1 -5 4\n', expectedOutput: '6' },
      { name: 'All negative', input: '4\n-8 -3 -6 -2\n', expectedOutput: '-2' },
      { name: 'One element', input: '1\n-11\n', expectedOutput: '-11' },
      { name: 'All positive', input: '3\n2 5 1\n', expectedOutput: '8' },
    ],
  },
];

export function getProblem(id: string | undefined): DsaProblem | undefined {
  return problems.find(problem => problem.id === id);
}
