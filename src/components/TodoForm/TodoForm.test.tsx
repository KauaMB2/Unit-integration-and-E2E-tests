import { render, screen, waitFor } from "@testing-library/react";
import { TodoForm } from ".";
import userEvent from "@testing-library/user-event";

const user = userEvent.setup();

describe('<TodoForm /> (integration)', () => {
    it('deve renderizar todos os componentes do form', async () => {
        const { btn, input } = renderForm();
        expect(btn).toBeInTheDocument();
        expect(input).toBeInTheDocument();
    });
    it('deve chamar a action com os valores corretos', async () => {
        const { btn, input, action } = renderForm();
        await user.type(input, 'tarefa');
        await user.click(btn);
        expect(action).toHaveBeenCalledExactlyOnceWith('tarefa');
    });
    it('deve cortar espaços do início e fim da description (trim)', async () => {
        const { btn, input, action } = renderForm();
        await user.type(input, '        tarefa      ');
        await user.click(btn);
        expect(action).toHaveBeenCalledExactlyOnceWith('tarefa');
    });
    it('deve limpar o input se o formulário retornar sucesso', async () => {
        const { btn, input } = renderForm();
        await user.type(input, 'tarefa');
        await user.click(btn);
        expect(input).toHaveValue('');
    });
    it('deve desativar o botão enquanto envia a action', async () => {
        const { btn, input } = renderForm({ delay: 20 });
        await user.type(input, 'tarefa');
        await user.click(btn);
        await waitFor(() => expect(btn).toBeDisabled());
        await waitFor(() => expect(btn).toBeEnabled());
    });
    it('deve desativar o input enquanto envia a action', async () => {
        const { btn, input } = renderForm({ delay: 20 });
        await user.type(input, 'tarefa');
        await user.click(btn);
        await waitFor(() => expect(input).toBeDisabled());
        await waitFor(() => expect(input).toBeEnabled());
    });
    it('deve trocar o texto do botão enquanto envia a action', async () => {
        const { btn, input } = renderForm({ delay: 20 });
        await user.type(input, 'tarefa');
        await user.click(btn);
        await waitFor(() => expect(btn).toHaveTextContent('Criando tarefa...'));
        await waitFor(() => expect(btn).toHaveTextContent('Criar tarefa'));
    });
    it('deve mostrar o erro quando a action retornar erro', async () => {
        const { btn, input } = renderForm({ success: false });
        await user.type(input, 'tarefa');
        await user.click(btn);
        const error = await screen.findByRole('alert');
        expect(error).toHaveTextContent('falha ao criar todo');
        expect(input).toHaveAttribute('aria-describedby', error.id);
    });
    it('deve manter o texto digitado no input se a action retornar erro', async () => {
        const { btn, input } = renderForm({ success: false });
        await user.type(input, 'tarefa');
        await user.click(btn);
        expect(input).toHaveValue('tarefa');
    });
});

type RenderForm = {
    delay?: number;
    success?: boolean;
}

function renderForm({ delay = 0, success = true }: RenderForm = {}){
    const actionSuccessResult = {
        success: true,
        todo: {id: 'id', description: 'description', createdAt: 'createdAt',}
    };
    const actionErrorResult = {
        success: false,
        errors: ['falha ao criar todo']
    };
    const actionResult = success ? actionSuccessResult : actionErrorResult;

    const actionNoDelay = vi.fn().mockResolvedValue(actionResult);
    const actionDelayed = vi.fn().mockImplementation(async () => {
        await new Promise(r => setTimeout(r, delay));
        return actionResult;
    });
    const action = delay > 0 ? actionDelayed : actionNoDelay;

    render(<TodoForm action={action} />);
    const input = screen.getByLabelText('Tarefa');
    const btn = screen.getByRole('button');

    return { btn, input, action }
}