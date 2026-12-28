const samples = {
  python: `def two_sum(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i, n):
            if nums[i] + nums[j] == target:
                return [i, j]
`,
  cpp: `#include <vector>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    int n = nums.size();
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++)
            if (nums[i] + nums[j] == target)
                return {i, j};
    return {};
}
`,
} as const;

export default samples;
